import os
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

from app import app


class LettersTest(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.password = uuid4().hex
        self.data = {"id": str(uuid4()), "message": "Hello 💜\n<script>alert(1)</script>"}
        path = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(patch.object(app, "instance_path", path))
        self.enterContext(patch.dict(os.environ, {
            "INBOX_PASSWORD": self.password, "EMAIL_FROM": "from@example.org",
            "EMAIL_TO": "to@example.org", "RESEND_API_KEY": "test",
        }, clear=True))
        self.mail = self.enterContext(patch("letters.urlopen"))

    def test_send_and_read(self):
        self.assertIn("Write Back to Me", self.client.get("/").text)
        self.mail.return_value.__enter__.return_value.read.return_value = b'{"id":"accepted"}'
        self.assertEqual(self.client.post("/reply", json=self.data).status_code, 201)
        self.assertEqual(self.client.post("/reply", json=self.data).status_code, 200)
        self.mail.assert_called_once()
        import json
        payload = json.loads(self.mail.call_args.args[0].data)
        self.assertEqual(payload["text"], self.data["message"])
        self.assertEqual(payload["to"], ["to@example.org"])
        self.assertNotIn("Hello", self.client.get("/inbox").text)
        denied = self.client.post("/inbox", data={"password": "wrong"})
        self.assertEqual(denied.status_code, 403)
        self.assertNotIn("Hello", denied.text)
        inbox = self.client.post("/inbox", data={"password": self.password})
        self.assertEqual(inbox.headers["Cache-Control"], "no-store")
        self.assertEqual(inbox.text.count("Hello"), 1)
        self.assertIn("&lt;script&gt;", inbox.text)
        self.assertIn("Email accepted", inbox.text)

    @patch("letters.time.time", return_value=1800000000)
    def test_mail_outage(self, clock):
        self.mail.side_effect = TimeoutError()
        self.assertEqual(self.client.post("/reply", json=self.data).status_code, 201)
        self.data["id"] = str(uuid4())
        self.assertEqual(self.client.post("/reply", json=self.data).status_code, 429)
        inbox = self.client.post("/inbox", data={"password": self.password})
        self.assertIn("Email unconfirmed", inbox.text)
        self.assertIn("Hello", inbox.text)

    def test_invalid_and_unconfigured(self):
        for message in ["  ", "a"*5001, None]:
            self.assertEqual(self.client.post("/reply", json=dict(self.data, message=message)).status_code, 400)
        del os.environ["INBOX_PASSWORD"]
        self.assertEqual(self.client.post("/reply", json=self.data).status_code, 503)
        self.assertEqual(self.client.post("/inbox", data={"password": ""}).status_code, 403)
        self.mail.assert_not_called()

import hmac
import json
import os
import sqlite3
import time
from contextlib import closing, contextmanager
from pathlib import Path
from urllib.request import Request, urlopen
from datetime import datetime, timezone
from uuid import UUID

import psycopg
from flask import Blueprint, current_app, render_template, request

letters = Blueprint("letters", __name__)


@contextmanager
def database():
    url = os.getenv("DATABASE_URL")
    if url:
        conn = psycopg.connect(url, connect_timeout=5)
    elif os.getenv("RENDER"):
        raise RuntimeError("Configure DATABASE_URL on Render")
    else:
        path = Path(current_app.instance_path)
        path.mkdir(exist_ok=True, mode=0o700)
        conn = sqlite3.connect(path / "letters.sqlite3")
    with closing(conn), conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS replies (
            id TEXT PRIMARY KEY, slot BIGINT UNIQUE, received BIGINT NOT NULL,
            message TEXT NOT NULL, emailed INTEGER DEFAULT 0)""")
        yield conn, "%s" if url else "?"


def notify(key, message):
    payload = {
        "from": os.environ["EMAIL_FROM"],
        "to": [os.environ["EMAIL_TO"]],
        "subject": "A new reply to your letter 💜",
        "text": message,
    }
    req = Request("https://api.resend.com/emails", json.dumps(payload).encode(), {
        "Authorization": "Bearer " + os.environ["RESEND_API_KEY"],
        "Content-Type": "application/json", "Idempotency-Key": key,
        "User-Agent": "Monthsary/1.0",
    })
    with urlopen(req, timeout=6) as response:
        return bool(json.load(response).get("id"))


@letters.after_request
def private(response):
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Frame-Options"] = "DENY"
    return response


@letters.post("/reply")
def reply():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {}, 400
    message = data.get("message")
    if not isinstance(message, str) or not 1 <= len(message.strip()) <= 5000 or "\0" in message:
        return {}, 400
    try:
        key = str(UUID(str(data.get("id"))))
    except ValueError:
        return {}, 400
    if not os.getenv("INBOX_PASSWORD"):
        return {}, 503
    message = message.strip()
    now = int(time.time())
    try:
        with database() as (db, p):
            # One new letter per 30-second window across all workers.
            inserted = db.execute(
                f"INSERT INTO replies (id, slot, received, message) VALUES ({p},{p},{p},{p}) ON CONFLICT DO NOTHING",
                (key, now // 30, now, message),
            ).rowcount
            if not inserted:
                row = db.execute(f"SELECT message FROM replies WHERE id={p}", (key,)).fetchone()
                return ({"saved": True}, 200) if row and row[0] == message else ({}, 429)
    except (sqlite3.Error, psycopg.Error, OSError, RuntimeError):
        current_app.logger.error("Reply storage unavailable")
        return {}, 503

    try:
        if notify(key, message):
            with database() as (db, p):
                db.execute(f"UPDATE replies SET emailed=1 WHERE id={p}", (key,))
    except Exception:
        # A mail failure must never prompt a duplicate submission or log private text.
        current_app.logger.warning("Reply saved but email status unavailable")
    return {"saved": True}, 201


@letters.route("/inbox", methods=["GET", "POST"])
def inbox():
    if request.method == "GET":
        return render_template("inbox.html")
    password = os.getenv("INBOX_PASSWORD")
    if not password or not hmac.compare_digest(password.encode(), request.form.get("password", "").encode()):
        return render_template("inbox.html", error="Unable to unlock the inbox."), 403
    try:
        with database() as (db, _):
            rows = db.execute("SELECT received, message, emailed FROM replies ORDER BY received DESC").fetchall()
    except (sqlite3.Error, psycopg.Error, OSError, RuntimeError):
        return render_template("inbox.html", error="Inbox unavailable. Try again later."), 503
    rows = [(datetime.fromtimestamp(t, timezone.utc).strftime("%d %b %Y · %H:%M UTC"), body, sent) for t, body, sent in rows]
    return render_template("inbox.html", rows=rows)

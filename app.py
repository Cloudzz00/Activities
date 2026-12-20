from pathlib import Path
from datetime import date
import os

from flask import Flask, render_template

from content import CONTENT
from letters import letters

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 65536
app.register_blueprint(letters)


@app.route("/")
def index():
    media = Path(app.static_folder)
    since = date.fromisoformat(CONTENT["since"]) if CONTENT["since"] else None
    return render_template(
        "index.html", c=CONTENT, since=since,
        voices=sorted(p.name for p in media.glob("voice-*") if p.suffix.lower() in {".mp3", ".wav", ".m4a", ".ogg"}),
        local_song=(media / "hey-there-delilah.mp3").is_file(),
    )


@app.route("/healthz")
def healthz():
    return "ok"


if __name__ == "__main__":
    # Local development only. On Render, gunicorn runs the app (see render.yaml).
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)

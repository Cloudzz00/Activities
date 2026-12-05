import os

from flask import Flask, render_template

from content import CONTENT

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html", c=CONTENT)


@app.route("/healthz")
def healthz():
    return "ok"


if __name__ == "__main__":
    # Local development only. On Render, gunicorn runs the app (see render.yaml).
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)

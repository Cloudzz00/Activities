# 💖 1st Monthsary Surprise

A small, interactive Flask website for a monthsary surprise:

1. **Intro**: "Happy 1st Monthsary" with floating hearts and a days-together counter
2. **The question**: "Do you love me?" The **No** button runs away 😜
3. **Mini game**: catch falling hearts to unlock the surprise
4. **Reasons I love you**: flip cards
5. **The envelope**: tap to open it, and the letter slides out with confetti 💌

## ✏️ Personalize it

Edit **`content.py`**. It holds her name, your name, your start date, the reasons, and the letter. No other file needs changing.

## ▶️ Run locally

```bash
pip install -r requirements.txt
python app.py
```

Then open http://localhost:5000

## 🚀 Deploy on Render (free)

1. Push this repo to GitHub.
2. Go to https://dashboard.render.com → **New** → **Blueprint**, and pick this repo
   (it reads `render.yaml` automatically).
   *Or* choose **New → Web Service** and set:
   - **Runtime:** Python
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `gunicorn app:app`
3. Wait for the deploy to finish, then send her the `https://<name>.onrender.com` link.

> Tip: free Render services fall asleep when idle, so the first visit can take ~30–50 seconds.
> Open the link yourself a minute before you send it so it's already awake.

## 💌 Reply and private inbox

On Render, open the web service’s **Environment** settings. Add these values
there, keep them out of Git, then save and redeploy the updated code.

| Variable | Value |
| --- | --- |
| INBOX_PASSWORD | A unique random password from a password manager, at least 24 characters. Keep this for yourself. |
| DATABASE_URL | The connection URL for a dedicated persistent PostgreSQL database. Use Render’s internal database URL in the same region or a TLS-enabled external connection. The database user needs permission to create the replies table. |
| RESEND_API_KEY | A sending key from https://resend.com/api-keys |
| EMAIL_FROM | A sender on your verified Resend domain |
| EMAIL_TO | Your personal email address |

Use HTTPS. Open the letter and choose **Write Back to Me** to send a test.
Visit **/inbox** on your site and enter the password. Check the email itself,
including spam. “Email accepted” means Resend accepted the request.
If email fails, the letter stays in the inbox. There is no automatic resend.
Lock the inbox and close the tab when finished on a shared device.

Anyone with the site URL can write a reply. The sender is unverified.
The server allows one new reply per 30-second window across the site.
Replies are stored as plain text in the database and sent via Resend.
Use a database plan that won't expire and maintain backups for keepsakes.

For local development, install requirements and export INBOX_PASSWORD in
the shell before starting the server. With no DATABASE_URL outside Render,
letters stay in instance/letters.sqlite3. Missing email settings leave them
in the inbox only. Without an inbox password, submissions are disabled.
Run `python -m unittest -v` for isolated tests with simulated email.

## Our little world

Open the collection from the intro or the final letter. Edit `open_when` and
`memories` in `content.py`. The fourth field of a memory can name a photo
in `static/`. The garden uses the start date and the visitor's local date.
Extra flowers stay in that browser's local storage.

The music menu loads Spotify on demand. Press play, then collapse the menu
to keep listening. Spotify may limit playback to a preview. For looping
playback, place an authorized copy at `static/hey-there-delilah.mp3`.
Add recordings such as `static/voice-Good-night.mp3` to the Voice page
(MP3, M4A, WAV or OGG). The file picker only plays files locally.

Anything in `static/` is publicly accessible on a deployed site. Only use
media you have permission to share. Restart Gunicorn after changing content.

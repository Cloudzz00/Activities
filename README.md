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

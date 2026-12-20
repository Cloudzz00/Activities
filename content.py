"""
✏️  EDIT THIS FILE to personalize the website.
Everything she sees (names, reasons, the letter) comes from here.
"""

CONTENT = {
    # What you call her (shown in the title)
    "her_name": "Baby",

    # Your name / sign-off at the bottom of the letter
    "your_name": "Your Baby",

    # The day you became official (YYYY-MM-DD). Used for the "days together" counter.
    # Set to "" to hide the counter.
    "since": "2026-11-21",

    # Intro screen
    "title": "Happy 1st Monthsary",
    "subtitle": "One month of us, and I'd choose you all over again. Here are some purple tulips for my favorite person...",

    # The cheeky question screen
    "question": "Before anything else... do you love me? 🥺",

    # Mini game: how many tulips she must catch to unlock the next part
    "hearts_to_catch": 10,

    # Flip cards: reasons I love you (any number works, 6 looks nicest)
    "reasons": [
        "You smile in Italy and somehow I’m smiling here in the Philippines.",
        "You make time for us, even when my night is still your afternoon.",
        "You tell me the little things about your day, and I feel like I was there.",
        "One “Babyyyyy” from you and I’m grinning at my phone.",
        "Even on a busy day, seeing your name pop up makes me smile.",
        "You make me look forward to the day we finally meet in person.",
    ],

    # The letter inside the envelope
    "letter_greeting": "My Baby,",
    "letter_body": [
        "Happy 1st monthsary, Babyyyyy! Ever since you said yes on November 21, "
        "I’ve had two little questions in my head whenever I look at the clock. "
        "What time is it in Italy? And is my Baby awake yet?",
        "Sometimes I’m getting ready for bed here in the Philippines while you still have half a day ahead of you. "
        "I love waking up and getting to hear how the rest of your day went. Even the tiny details make me feel closer to you.",
        "I wish I could hand you these purple tulips myself today. I’d love to see you smile, "
        "pull you into a hug, and stay there a little longer than you expect.",
        "Until I can, I’ll keep making time for us. Thank you for making time for me, too. "
        "Mahal na mahal kita, Baby. Ti amo. 💜",
    ],
    "letter_closing": "Forever yours,",
}

CONTENT["open_when"] = [
    ("you miss me", "I miss you too, Baby. Sometimes I reread our messages and catch myself smiling at the same parts all over again."),
    ("you can’t sleep", "It’s okay to put your phone down, Baby. My messages will still be here when you wake up. Sending you a goodnight kiss all the way from the Philippines. Buonanotte, amore mio. 💜"),
    ("today was hard", "You don’t have to find the right words, Baby. Send me a little purple heart if that’s all you have the energy for. I’ll know you need a little extra love."),
    ("you need a smile", "Try saying “Babyyyyy” out loud. Now picture me in the Philippines grinning at my phone like an idiot. Works every time."),
]

# Label, title, note, optional image filename in static/
CONTENT["memories"] = [
    ("Day one", "You said yes", "Somewhere between Italy and the Philippines, we became us.", ""),
    ("Month one", "A handful of purple tulips", "I wanted to give you flowers, so I made a place where you can come back and watch them grow.", ""),
]

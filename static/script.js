const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const TULIP_SRC = "/static/tulip.svg";
// Put an emoji, or our purple tulip drawing for 🌷, inside an element
function fill(el, emoji) {
  if (emoji === "🌷") {
    const img = document.createElement("img");
    img.src = TULIP_SRC;
    img.alt = "";
    img.draggable = false;
    img.className = "tulip-fill";
    el.appendChild(img);
  } else {
    el.textContent = emoji;
  }
}

/* ---------- screen navigation ---------- */
function show(id) {
  $$(".screen").forEach((s) => s.classList.remove("active"));
  $("#" + id).classList.add("active");
  window.scrollTo(0, 0);
  if (id === "game") startGame();
}
$$("[data-next]").forEach((b) => b.addEventListener("click", () => show(b.dataset.next)));

/* ---------- floating background ---------- */
const bgEmojis = ["🌷", "🌷", "🌷", "💜", "✨", "🦋", "💜", "🌷"];
function spawnBg() {
  const e = document.createElement("span");
  e.className = "bg-float";
  fill(e, pick(bgEmojis));
  e.style.left = Math.random() * 100 + "vw";
  e.style.fontSize = 12 + Math.random() * 18 + "px";
  const dur = 8 + Math.random() * 8;
  e.style.animationDuration = dur + "s";
  $("#bg").appendChild(e);
  setTimeout(() => e.remove(), dur * 1000);
}
for (let i = 0; i < 8; i++) setTimeout(spawnBg, i * 300);
setInterval(spawnBg, 700);

/* ---------- days together counter ---------- */
const counter = $("#counter");
if (counter) {
  const since = new Date(counter.dataset.since + "T00:00:00");
  const days = Math.floor((Date.now() - since) / 86400000);
  if (!isNaN(days) && days >= 0) counter.textContent = `${days} days of us 💜`;
}

/* ---------- little tulip bursts ---------- */
function burst(x, y, n = 14) {
  for (let i = 0; i < n; i++) {
    const h = document.createElement("span");
    h.className = "burst";
    fill(h, pick(["🌷", "💜", "✨", "🌷"]));
    const a = (Math.PI * 2 * i) / n;
    const r = 60 + Math.random() * 60;
    h.style.left = x + "px";
    h.style.top = y + "px";
    h.style.setProperty("--dx", Math.cos(a) * r + "px");
    h.style.setProperty("--dy", Math.sin(a) * r + "px");
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 900);
  }
}

/* ---------- the "do you love me?" question ---------- */
const noBtn = $("#noBtn");
const yesBtn = $("#yesBtn");
const noTexts = ["No", "Are you sure?", "Think again 🥺", "Pleaseee", "Can't catch me 😜", "Wrong button!", "Just press Yes 😤", "Nope, try again"];
let noCount = 0;

function dodge(e) {
  e.preventDefault();
  noCount++;
  noBtn.textContent = noTexts[noCount % noTexts.length];
  const pad = 16;
  const w = noBtn.offsetWidth;
  const h = noBtn.offsetHeight;
  noBtn.style.position = "fixed";
  noBtn.style.left = pad + Math.random() * (window.innerWidth - w - pad * 2) + "px";
  noBtn.style.top = pad + Math.random() * (window.innerHeight - h - pad * 2) + "px";
  yesBtn.style.transform = `scale(${Math.min(1 + noCount * 0.12, 1.9)})`;
}
noBtn.addEventListener("mouseenter", dodge);
noBtn.addEventListener("touchstart", dodge, { passive: false });
noBtn.addEventListener("click", dodge);

yesBtn.addEventListener("click", (e) => {
  burst(e.clientX, e.clientY, 18);
  setTimeout(() => {
    noBtn.removeAttribute("style");
    noBtn.textContent = "No";
    yesBtn.removeAttribute("style");
    noCount = 0;
    show("game");
  }, 600);
});

/* ---------- catch the tulips game ---------- */
const goal = parseInt($("#game").dataset.goal, 10) || 10;
const playArea = $("#playArea");
let caught = 0;
let spawnTimer = null;

function updateScore() {
  $("#score").textContent = caught;
  $("#bar").style.width = Math.min((caught / goal) * 100, 100) + "%";
}

function startGame() {
  caught = 0;
  updateScore();
  $("#gameDone").classList.add("hidden");
  playArea.querySelectorAll(".catch-heart").forEach((h) => h.remove());
  clearInterval(spawnTimer);
  spawnTimer = setInterval(spawnHeart, 650);
}

function spawnHeart() {
  const h = document.createElement("button");
  h.type = "button";
  h.className = "catch-heart";
  fill(h, "🌷");
  h.style.left = 3 + Math.random() * 82 + "%";
  h.style.animationDuration = 2.6 + Math.random() * 2 + "s";
  h.addEventListener("pointerdown", (e) => catchHeart(h, e));
  h.addEventListener("animationend", () => h.remove());
  playArea.appendChild(h);
}

function catchHeart(h, e) {
  if (h.dataset.caught) return;
  h.dataset.caught = "1";
  h.style.top = getComputedStyle(h).top; // freeze where it was tapped
  h.classList.add("pop");
  burst(e.clientX, e.clientY, 6);
  caught++;
  updateScore();
  if (caught >= goal) winGame();
}

function winGame() {
  clearInterval(spawnTimer);
  playArea.querySelectorAll(".catch-heart:not(.pop)").forEach((h) => h.remove());
  $("#gameDone").classList.remove("hidden");
}

/* ---------- flip cards ---------- */
const cards = $$(".card");
cards.forEach((card) =>
  card.addEventListener("click", () => {
    card.classList.add("flipped");
    if ($$(".card.flipped").length === cards.length) {
      setTimeout(() => $("#toEnvelope").classList.remove("hidden"), 600);
    }
  })
);

/* ---------- envelope & letter ---------- */
const envelope = $("#envelope");
const modal = $("#letterModal");

function confetti(n = 140) {
  const colors = ["#9b5de5", "#7b2cbf", "#c77dff", "#e0c3fc", "#fff", "#62b878"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = pick(colors);
    c.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    const dur = 2.5 + Math.random() * 2.5;
    c.style.animationDuration = dur + "s";
    c.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), (dur + 1) * 1000);
  }
}

function openEnvelope() {
  if (envelope.classList.contains("open")) {
    modal.classList.remove("hidden");
    return;
  }
  envelope.classList.add("open");
  $("#mailHint").textContent = "💜";
  setTimeout(() => {
    confetti();
    modal.classList.remove("hidden");
    $("#mailHint").textContent = "Tap the letter to read it again";
  }, 1500);
}
envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEnvelope(); }
});

$("#closeLetter").addEventListener("click", () => modal.classList.add("hidden"));
$("#restart").addEventListener("click", () => window.location.reload());

const replyForm = $("#replyForm");
const replyStatus = $("#replyStatus");
const note = replyForm.elements.message;
let replyId;
note.addEventListener("input", () => {
  replyId = null;
  note.setCustomValidity("");
});
replyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!note.value.trim()) {
    note.setCustomValidity("Write a few words first 💜");
    note.reportValidity();
    return;
  }
  const send = replyForm.querySelector("button");
  if (send.disabled) return;
  send.disabled = note.readOnly = true;
  replyStatus.textContent = "Sending your letter…";
  try {
    replyId ||= crypto.randomUUID();
    const response = await fetch(replyForm.action, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({id: replyId, message: note.value}),
      signal: AbortSignal.timeout(20000)
    });
    if (response.status === 429) {
      replyStatus.textContent = "Please wait 30 seconds before sending another letter.";
    } else if (response.ok && (await response.json()).saved) {
      replyForm.reset();
      replyForm.hidden = true;
      replyStatus.classList.add("delivered");
      replyStatus.textContent = "Your letter is in your Baby’s inbox 💜";
      confetti(40);
    } else {
      replyStatus.textContent = "Couldn’t save your letter. Keep a copy and try again later.";
    }
  } catch {
    replyStatus.textContent = "Couldn’t confirm delivery. Try sending again.";
  } finally {
    send.disabled = note.readOnly = false;
  }
});

const ending = $("#ending");
const film = ending.querySelector("video");
function playEnding() {
  film.currentTime = 0;
  film.play().catch(() => {
    // Native controls remain available if the browser blocks playback.
    if (ending.open) film.focus();
  });
}
$("#watchEnding").onclick = () => {
  const music = $("#song");
  music.open = false;
  music.querySelector("audio")?.pause();
  music.querySelector("iframe")?.removeAttribute("src");
  ending.showModal();
  playEnding();
};
$("#replayEnding").onclick = playEnding;
ending.onclose = () => film.pause();

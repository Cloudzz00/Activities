(() => {
  const book = document.querySelector("#book");
  const song = document.querySelector("#song");
  const frame = song.querySelector("iframe");
  song.ontoggle = () => {
    if (song.open && frame && !frame.src) frame.src = frame.dataset.src;
  };

  const clocks = [...book.querySelectorAll("time")].map(el => {
    const timeZone = el.dataset.zone;
    const time = new Intl.DateTimeFormat("en-US", { timeZone, timeStyle: "short" });
    const day = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", month: "short", day: "numeric" });
    return now => {
      el.textContent = time.format(now);
      el.nextElementSibling.textContent = day.format(now);
    };
  });
  const update = () => {
    const now = new Date();
    clocks.forEach(render => render(now));
    drawGarden(now);
  };
  let timer;
  document.querySelectorAll("[data-book]").forEach(button => {
    button.onclick = () => {
      song.open = false;
      update();
      book.showModal();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        book.querySelector("svg").pauseAnimations();
      }
      timer = setInterval(update, 10000);
    };
  });
  const pauseNotes = () => book.querySelectorAll("audio").forEach(audio => audio.pause());
  book.onclose = () => {
    clearInterval(timer);
    pauseNotes();
  };
  const buttons = book.querySelectorAll("nav button");
  buttons.forEach(button => {
    button.onclick = () => {
      pauseNotes();
      buttons.forEach(item => {
        item.setAttribute("aria-pressed", String(item === button));
        document.getElementById(item.getAttribute("aria-controls")).hidden = item !== button;
      });
    };
  });
  const player = document.querySelector("#notePlayer");
  document.querySelector("#noteFile").onchange = event => {
    const file = event.target.files[0];
    if (!file) return;
    if (player.src) URL.revokeObjectURL(player.src);
    player.src = URL.createObjectURL(file);
    player.hidden = false;
  };

  const bed = document.querySelector("#bed");
  const key = "tulips:" + bed.dataset.start;
  const plant = document.querySelector("#plant");
  const limit = 48;
  function storageError() {
    document.querySelector("#gardenHint").textContent = "Storage unavailable. Extra flowers last until you refresh.";
  }
  let extra = 0;
  try {
    const saved = Number(localStorage.getItem(key));
    if (Number.isInteger(saved) && saved >= 0 && saved <= limit) extra = saved;
  } catch { storageError(); }

  function drawGarden(now) {
    const [year, month, day] = bed.dataset.start.split("-").map(Number);
    const months = (now.getFullYear() - year) * 12 + now.getMonth() + 1 - month;
    const anniversary = Math.min(day, new Date(now.getFullYear(), now.getMonth()+1, 0).getDate());
    const total = extra + (year ? Math.max(0, months + Number(now.getDate() >= anniversary)) : 1);
    if (bed.dataset.count === String(total)) return;
    bed.dataset.count = total;
    bed.replaceChildren();
    for (let i = 0; i < Math.min(total, limit); i++) {
      const flower = new Image();
      flower.src = "/static/tulip.svg";
      flower.alt = "";
      flower.style.height = (48 + (i * 17) % 32) + "px";
      flower.style.filter = "hue-rotate(" + (i % 4 * 14) + "deg)";
      bed.append(flower);
    }
    document.querySelector("#bloomCount").textContent = total + (total === 1 ? " tulip" : " tulips") + " in bloom";
    plant.disabled = total >= limit;
    plant.textContent = plant.disabled ? "Garden full" : "Plant a tulip";
  }
  plant.onclick = () => {
    extra++;
    try { localStorage.setItem(key, extra); } catch { storageError(); }
    drawGarden(new Date());
  };
})();

// Forever Duo — each wave adds a little speed and tougher sprites.
(() => {
  const lanes = [...document.querySelectorAll(".lane")];
  const start = $("#duoStart");
  const skill = $("#duoSkill");
  const exit = $("#duoExit");
  const hint = $("#duoHint");
  const sprites = new Set();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame, last, delay, wave, spawned, lives, charge, cleared, playing;

  function spawn(lane, hp, position = 100) {
    const node = document.createElement("span");
    node.className = hp > 1 ? "sprite elite" : "sprite";
    node.style.left = position + "%";
    node.style.setProperty("--hp", "100%");
    lane.querySelector(".track").append(node);
    sprites.add({node, lane, hp, max: hp, position});
  }

  function remove(sprite) {
    sprites.delete(sprite);
    sprite.node.remove();
  }

  function update() {
    $("#lives").textContent = "♥".repeat(lives) + "♡".repeat(3 - lives);
    $("#wave").textContent = "Wave " + wave + " / 3";
    $("#cleared").textContent = cleared + " / 12";
    skill.disabled = charge < 4;
    skill.textContent = charge === 4 ? "✦ Duo burst · Clear all lanes" : "✦ Duo burst · " + charge + " / 4";
  }

  function flash(lane) {
    if (!reduced.matches) lane.animate([
      {boxShadow: "inset 0 0 35px #ffdb95"}, {boxShadow: "none"}
    ], 320);
  }

  lanes.forEach((lane, i) => {
    spawn(lane, 1, [54, 78, 38][i]);
    lane.addEventListener("click", () => {
      // All sprites in a wave move at the same speed, so the oldest is closest.
      const target = [...sprites].find(s => s.lane === lane);
      if (!playing || !target) return;
      flash(lane);
      target.hp--;
      target.node.style.setProperty("--hp", (100 * target.hp / target.max) + "%");
      charge = Math.min(4, charge + 1);
      if (!target.hp) {
        remove(target);
        cleared++;
      }
      update();
    });
  });

  skill.addEventListener("click", () => {
    if (!playing || charge < 4 || !sprites.size) return;
    cleared += sprites.size;
    sprites.forEach(remove);
    lanes.forEach(flash);
    charge = 0;
    update();
  });

  function stop() {
    playing = false;
    cancelAnimationFrame(frame);
    sprites.forEach(remove);
    lanes.forEach(lane => lane.disabled = true);
    skill.classList.add("hidden");
  }

  function finish(won) {
    stop();
    hint.textContent = won
      ? "Victory! From the Philippines to Italy, I’d pick you as my duo every time, Baby."
      : "Our base fell, but I’m still on your team, Baby. Let’s try again!";
    start.classList.remove("hidden");
    start.textContent = won ? "Open my letter 💌" : "Try again";
    exit.textContent = won ? "Play again" : "Skip to my letter →";
    start.onclick = won ? openMail : begin;
    exit.onclick = won ? begin : openMail;
    if (won && !reduced.matches) confetti(65);
  }

  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    delay -= dt;
    if (spawned === 4 && !sprites.size) {
      if (wave === 3) return finish(true);
      wave++;
      spawned = 0;
      delay = .6;
      hint.textContent = "Glowing sprites need two hits. Use Duo burst to clear them all!";
      update();
    }
    if (spawned < 4 && delay <= 0) {
      const lane = lanes[Math.floor(Math.random() * lanes.length)];
      spawn(lane, wave > 1 && spawned % 2 === 0 ? 2 : 1);
      spawned++;
      delay = 1.6 - wave * .2;
    }
    for (const sprite of sprites) {
      sprite.position -= dt * (14 + wave * 3);
      sprite.node.style.left = sprite.position + "%";
      if (sprite.position <= 0) {
        remove(sprite);
        lives--;
        update();
        if (!lives) return finish(false);
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function begin() {
    sprites.forEach(remove);
    lives = 3;
    wave = 1;
    spawned = charge = cleared = delay = 0;
    playing = true;
    start.classList.add("hidden");
    skill.classList.remove("hidden");
    exit.textContent = "Skip to my letter →";
    exit.onclick = openMail;
    hint.textContent = "Tap a lane to defend it. Four hits charge our Duo burst!";
    lanes.forEach(lane => lane.disabled = false);
    update();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function openMail() {
    stop();
    show("mail");
  }

  start.onclick = begin;
  exit.onclick = openMail;
})();

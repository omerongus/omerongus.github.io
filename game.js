// Minijuego: las letras de OMERONGUS son plataformas que se encienden al pisarlas.
(() => {
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const status = document.getElementById("status");
  const restart = document.getElementById("restart");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(pointer: coarse)");

  const INK = "#221a4d", GROUND = "#12a36f", BODY = "#ffffff";
  const COLORS = ["#ee3d4a", "#2f55f5", "#0c8f60", "#f0569f", "#7a3df0"];
  const GRAVITY = 2400, JUMP = 980, SPEED = 400, STEP = 1 / 120;

  // Cada letra ocupa 100 x 120, con trazo de 30.
  const GLYPHS = {
    O: "M50 15C95 15 95 105 50 105C5 105 5 15 50 15Z",
    M: "M15 120V24L50 72L85 24V120",
    E: "M90 15H20V105H90M20 60H80",
    R: "M20 120V15H56C92 15 92 70 56 70H20M50 70L86 120",
    N: "M17 120V20L83 100V0",
    G: "M84 36C70 2 16 8 16 60C16 114 84 114 84 66H52",
    U: "M17 0V62C17 120 83 120 83 62V0",
    S: "M83 34C72 8 18 8 18 36C18 66 83 54 83 84C83 112 24 112 16 84"
  };
  for (const k in GLYPHS) GLYPHS[k] = new Path2D(GLYPHS[k]);

  const WORD = [..."OMERONGUS"];
  const WIDE = { w: 1120, h: 510, lift: [10, 70, 150, 90, 20, 110, 180, 100, 30] };
  const TALL = { w: 400, h: 680, lift: [336, 350, 340, 168, 182, 172, 8, 20, 10] };

  const keys = { left: false, right: false };
  const player = { x: 0, y: 0, vx: 0, vy: 0, face: 1, air: false, squash: 0 };
  let world, letters = [], confetti = [];
  let scale = 1, offX = 0, floor = 0, minX = 0, maxX = 0, dpr = 1;
  let buffer = 0, coyote = 0, won = 0, time = 0;

  const lit = () => letters.filter(l => l.color).length;

  function say() {
    const n = lit();
    status.textContent = n === WORD.length ? TEXT.win
      : n ? TEXT.progress(n, WORD.length)
      : touch.matches ? TEXT.touch : TEXT.keys;
    restart.hidden = n !== WORD.length;
  }

  function resize() {
    const cssW = canvas.parentElement.clientWidth;
    const next = cssW < 700 ? TALL : WIDE;
    const maxH = next === TALL ? Math.min(640, Math.max(380, innerHeight - 216)) : Math.max(380, innerHeight * 0.7);
    scale = Math.min(cssW / next.w, maxH / next.h);
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(next.h * scale * dpr);
    canvas.style.height = next.h * scale + "px";
    offX = (cssW / scale - next.w) / 2;
    minX = -offX + 26;
    maxX = next.w + offX - 26;
    floor = next.h - 50;

    if (next !== world) {
      const old = letters;
      world = next;
      const cols = world === TALL ? 3 : 9;
      const pitch = world === TALL ? 122 : 116;
      const left = (world.w - (cols * pitch - (pitch - 100))) / 2;
      letters = WORD.map((ch, i) => ({
        ch, x: left + (i % cols) * pitch, y: floor - 120 - world.lift[i],
        color: old[i] ? old[i].color : null, dip: 0, vd: 0
      }));
      confetti = [];
      player.x = world === TALL ? 200 : 40;
      player.y = floor;
      player.vx = player.vy = 0;
    }
    player.x = Math.max(minX, Math.min(maxX, player.x));
    draw();
  }

  function land(letter) {
    letter.vd = calm.matches ? 0 : 160;
    if (letter.color) return;
    letter.color = COLORS[letters.indexOf(letter) % COLORS.length];
    if (lit() === WORD.length) {
      won = time;
      if (!calm.matches) burst();
    }
    say();
  }

  function burst() {
    for (let i = 0; i < 140; i++) confetti.push({
      x: minX + Math.random() * (maxX - minX), y: -Math.random() * 350,
      vy: 180 + Math.random() * 220, s: 8 + Math.random() * 10,
      a: Math.random() * 6, color: COLORS[i % COLORS.length]
    });
  }

  function update(dt) {
    time += dt;
    const dir = keys.right - keys.left;
    if (dir) player.face = dir;
    player.vx += (dir * SPEED - player.vx) * Math.min(1, dt * 14);
    player.x = Math.max(minX, Math.min(maxX, player.x + player.vx * dt));

    buffer -= dt;
    coyote = player.air ? coyote - dt : 0.09;
    if (buffer > 0 && coyote > 0) {
      player.vy = -JUMP;
      player.air = true;
      buffer = coyote = 0;
    }

    const prev = player.y, fall = player.vy;
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y < 74) { player.y = 74; player.vy = Math.max(0, player.vy); }
    const wasAir = player.air;
    player.air = true;
    if (player.vy >= 0) {
      let hit = null, top = floor;
      for (const l of letters) {
        // Plataformas de un solo sentido: solo frenan al caer desde arriba.
        if (player.x > l.x - 2 && player.x < l.x + 102 &&
            prev <= l.y + 0.01 && player.y >= l.y && l.y < top) { hit = l; top = l.y; }
      }
      if (player.y >= top) {
        player.y = top;
        player.vy = 0;
        player.air = false;
        if (wasAir && fall > 60) {
          player.squash = calm.matches ? 0 : 1;
          if (hit) land(hit);
        }
      }
    }
    player.squash *= Math.exp(-dt * 12);

    for (const l of letters) {
      l.vd += (-l.dip * 320 - l.vd * 14) * dt;
      l.dip += l.vd * dt;
    }
    for (const c of confetti) { c.y += c.vy * dt; c.a += dt * 4; }
    confetti = confetti.filter(c => c.y < floor);
  }

  function drawLetter(l, i) {
    let bounce = 0;
    if (lit() === WORD.length && !calm.matches) {
      const t = time - won - i * 0.07;
      if (t > 0 && t < 1.6) bounce = -Math.abs(Math.sin(t * 6)) * 18 * (1 - t / 1.6);
    }
    ctx.save();
    ctx.translate(l.x, l.y + l.dip + bounce);
    ctx.lineWidth = 30;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.rect(-10, 0, 120, 120);
    ctx.clip();
    ctx.strokeStyle = l.color || INK;
    ctx.stroke(GLYPHS[l.ch]);
    ctx.restore();
    return bounce;
  }

  function drawPlayer() {
    const on = !player.air && letters.find(l => Math.abs(l.y - player.y) < 0.5 && player.x > l.x - 2 && player.x < l.x + 102);
    const walking = !player.air && Math.abs(player.vx) > 30;
    const stride = walking ? Math.sin(time * 22) * 6 : 0;
    ctx.save();
    ctx.translate(player.x, player.y + (on ? on.dip : 0));
    ctx.scale(player.face * (1 + player.squash * 0.22), 1 - player.squash * 0.22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = ctx.lineJoin = "round";
    // Patas
    ctx.beginPath();
    ctx.moveTo(-9, -14); ctx.lineTo(-9 + stride, -3); ctx.lineTo(-3 + stride, -3);
    ctx.moveTo(9, -14); ctx.lineTo(9 - stride, -3); ctx.lineTo(15 - stride, -3);
    ctx.stroke();
    // Cuerpo con dos cuernitos
    ctx.beginPath();
    ctx.moveTo(-23, -14);
    ctx.lineTo(-23, -50); ctx.lineTo(-14, -66); ctx.lineTo(-6, -54);
    ctx.lineTo(6, -54); ctx.lineTo(14, -66); ctx.lineTo(23, -50);
    ctx.lineTo(23, -14);
    ctx.closePath();
    ctx.fillStyle = BODY;
    ctx.fill();
    ctx.stroke();
    // Cara
    ctx.fillStyle = INK;
    for (const x of [1, 14]) {
      ctx.beginPath();
      ctx.ellipse(x, -40, 3.6, player.air ? 6.5 : 5, 0, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#f0569f";
    ctx.beginPath();
    ctx.ellipse(8, -26, 5, player.air ? 5 : 2.5, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const k = scale * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, offX * k, 0);
    ctx.fillStyle = GROUND;
    ctx.fillRect(-offX - 5, floor, world.w + offX * 2 + 10, 70);
    letters.forEach(drawLetter);
    drawPlayer();
    for (const c of confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.a);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.s / 2, -c.s / 3, c.s, c.s / 1.5);
      ctx.restore();
    }
  }

  // Bucle de paso fijo, en pausa cuando el juego no está en pantalla.
  let visible = true, last = 0, acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    acc += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (acc >= STEP) { update(STEP); acc -= STEP; }
    draw();
  }
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }).observe(canvas);

  // Controles
  const jump = () => { buffer = 0.12; };
  const release = () => { if (player.vy < -350) player.vy = -350; };
  const drop = () => {
    if (player.air || player.y >= floor) return false;
    player.y += 1; // ya debajo del borde, la letra no frena
    return true;
  };
  const MAP = {
    ArrowDown: "drop", KeyS: "drop",
    ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
    ArrowUp: "jump", KeyW: "jump", Space: "jump"
  };
  addEventListener("keydown", e => {
    const act = MAP[e.code];
    if (!act || e.ctrlKey || e.metaKey || e.altKey || !visible) return;
    if (document.activeElement !== document.body && document.activeElement !== canvas) return;
    if (act === "drop") { if (drop()) e.preventDefault(); return; }
    e.preventDefault();
    if (act !== "jump") keys[act] = true;
    else if (!e.repeat) jump();
  });
  addEventListener("keyup", e => {
    const act = MAP[e.code];
    if (act === "jump") release();
    else if (act) keys[act] = false;
  });
  addEventListener("blur", () => { keys.left = keys.right = false; });

  for (const b of document.querySelectorAll("[data-key]")) {
    const act = b.dataset.key;
    b.addEventListener("pointerdown", e => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      if (act === "jump") jump(); else if (act === "drop") drop(); else keys[act] = true;
    });
    const up = () => { if (act === "jump") release(); else keys[act] = false; };
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("contextmenu", e => e.preventDefault());
  }

  restart.addEventListener("click", () => {
    for (const l of letters) l.color = null;
    confetti = [];
    player.x = world === TALL ? 200 : 40;
    player.y = floor;
    player.vx = player.vy = 0;
    say();
    canvas.focus({ preventScroll: true });
  });

  window.omerongus = { player, get letters() { return letters; } }; // para curiosear en la consola
  addEventListener("resize", resize);
  resize();
  say();
  requestAnimationFrame(t => { last = t; frame(t); });
})();

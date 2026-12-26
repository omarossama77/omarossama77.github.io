// The club door above the Dress Code card: guests queue up, the bouncer slaps them or lets them in, in random runs.
// Everything is drawn in "art pixels": PX is their size on the page, K their size in the canvas.
(function () {
  const root = document.querySelector(".club"), apps = document.getElementById("apps");
  if (!root || !apps || !("IntersectionObserver" in window)) return;
  const cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const PX = 1.5, K = 3, H = 76, FLOOR = 72, GAP = 27;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pen = (c, X, Y) => (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(X) + x, Math.round(Y) + y, w, h); };

  const FONT = { A: "010101111101101", B: "110101110101110", C: "011100100100011", E: "111100110100111", H: "101101111101101", I: "111010010010111", K: "101101110101101", L: "100100100100111", M: "1000111011101011000110001", N: "10011101101110011001", O: "010101101101010", P: "110101110100100", R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", Y: "101101010010010", "-": "000000111000000", "!": "111", ".": "00001", " ": "0000000000" };
  FONT["!"] = "11101";
  const textW = (s) => [...s].reduce((n, ch) => n + FONT[ch].length / 5 + 1, -1);
  const text = (c, s, x, y, col) => { c.fillStyle = col; for (const ch of s) { const g = FONT[ch], n = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") c.fillRect(x + i % n, y + (i / n | 0), 1, 1); x += n + 1; } };

  // ---------- guests: the little orange agent (24 x 16, facing right) in different outfits ----------
  const jacket = (r, a, b, from = 5) => { r(4, from, 16, 12 - from, a); r(4, from, 3, 12 - from, b); r(1, 4, 3, 4, b); r(20, 4, 3, 4, a); };
  const shades = (r, col = "#111114") => { r(5, 2, 5, 3, col); r(14, 2, 5, 3, col); r(10, 2, 4, 1, col); r(6, 2, 1, 1, "#7f8aa8"); r(15, 2, 1, 1, "#7f8aa8"); };
  const chain = (r) => { r(9, 6, 1, 2, "#ffd60a"); r(10, 8, 4, 1, "#ffd60a"); r(14, 6, 1, 2, "#ffd60a"); };
  const OUTFITS = [
    (r) => { // ushanka and a grey officer's coat
      jacket(r, "#5d6b57", "#475343", 6); r(11, 6, 2, 6, "#475343"); r(9, 7, 1, 1, "#ffd60a"); r(14, 7, 1, 1, "#ffd60a"); r(9, 10, 1, 1, "#ffd60a"); r(14, 10, 1, 1, "#ffd60a");
      r(3, -7, 18, 7, "#6b4a32"); r(4, -8, 16, 1, "#6b4a32"); r(5, -5, 14, 5, "#94694a"); r(6, -4, 12, 1, "#a97c5a"); r(1, -3, 4, 9, "#7c573b"); r(20, -3, 3, 9, "#7c573b"); r(11, -4, 2, 3, "#e5322b"); r(10, -3, 4, 1, "#e5322b"); },
    (r) => { // leather jacket, mohawk, shades
      jacket(r, "#26262e", "#17171c"); r(11, 5, 1, 7, "#b9bcc7"); r(8, 5, 2, 3, "#3d3d49"); r(13, 5, 2, 3, "#3d3d49"); r(16, 9, 2, 1, "#b9bcc7");
      r(8, -2, 9, 2, "#ff375f"); r(9, -4, 2, 2, "#ff375f"); r(12, -5, 2, 3, "#ff375f"); r(15, -4, 2, 2, "#ff375f"); shades(r); },
    (r) => { // pink flower shirt and orange mohawk, from the cover
      jacket(r, "#ff8ac4", "#e56aa8"); [[6, 6], [12, 7], [17, 6], [8, 10], [15, 10]].forEach(([x, y]) => { r(x, y, 2, 1, "#8c1f4b"); r(x, y + 1, 1, 1, "#8c1f4b"); }); r(4, 11, 16, 2, "#2f49d1");
      r(11, -5, 3, 5, "#ff5a2b"); r(12, -6, 1, 1, "#ff5a2b"); shades(r); },
    (r) => { // green buns and a gold ring, from the game
      jacket(r, "#1d1d22", "#121216"); r(11, 8, 3, 3, "#d9a520"); r(12, 9, 1, 1, "#1d1d22");
      r(4, -3, 16, 4, "#8bf53c"); r(6, -4, 12, 1, "#8bf53c"); r(0, -4, 5, 5, "#6fd126"); r(19, -4, 5, 5, "#8bf53c"); r(7, -3, 5, 1, "#c2ff8a"); },
    (r) => { // red gown and party hat, from the game
      jacket(r, "#e02a2a", "#b41d1d"); r(3, 11, 18, 4, "#e02a2a"); r(3, 11, 3, 4, "#b41d1d"); r(4, 9, 16, 1, "#ffd60a"); r(1, 4, 3, 4, "#c57b5d"); r(20, 4, 3, 4, "#c57b5d");
      r(3, -2, 18, 3, "#f3d98b"); r(2, 0, 2, 7, "#f3d98b"); r(9, -4, 6, 2, "#ffd60a"); r(10, -6, 4, 2, "#ffb300"); r(11, -8, 2, 2, "#ffd60a"); },
    (r) => { // yellow puffer and a teal beanie
      jacket(r, "#ffc21a", "#e09a00", 4); r(4, 6, 16, 1, "#c98300"); r(4, 9, 16, 1, "#c98300"); r(11, 4, 1, 8, "#7a5200");
      r(4, -4, 16, 3, "#19a6a0"); r(3, -1, 18, 2, "#12807b"); r(6, -5, 12, 1, "#19a6a0"); r(10, -8, 4, 3, "#e9fffd"); },
    (r) => { // top hat, tails, bow tie, monocle
      jacket(r, "#23252f", "#171820"); r(9, 5, 6, 7, "#f4f1ea"); r(9, 5, 2, 2, "#e5322b"); r(13, 5, 2, 2, "#e5322b"); r(11, 6, 2, 1, "#a81f1a"); r(12, 9, 1, 1, "#23252f");
      r(6, -10, 12, 9, "#2b2d39"); r(6, -10, 2, 9, "#3b3e4d"); r(6, -4, 12, 2, "#e5322b"); r(2, -1, 20, 2, "#2b2d39"); r(16, 1, 4, 1, "#ffd60a"); r(16, 4, 4, 1, "#ffd60a"); r(19, 2, 1, 5, "#ffd60a"); },
    (r) => { // cowboy with denim
      jacket(r, "#4a78b8", "#365c92"); r(11, 5, 2, 7, "#f4f1ea"); r(6, 7, 3, 2, "#365c92"); r(15, 7, 3, 2, "#365c92"); r(8, 5, 8, 1, "#e5322b"); r(10, 6, 4, 1, "#e5322b");
      r(7, -7, 10, 5, "#a86c39"); r(11, -7, 2, 1, "#7f4e26"); r(7, -3, 10, 1, "#5d3718"); r(0, -2, 24, 2, "#a86c39"); r(-1, -4, 2, 2, "#a86c39"); r(23, -4, 2, 2, "#a86c39"); },
    (r) => { // white fur coat, pink hair, heart shades
      jacket(r, "#f3f1f7", "#d2cde0", 4); [[5, 5], [9, 7], [15, 6], [18, 9], [7, 10], [13, 10]].forEach(([x, y]) => r(x, y, 2, 1, "#d2cde0")); r(3, 11, 18, 2, "#f3f1f7");
      r(4, -4, 16, 4, "#ff5fc4"); r(6, -6, 11, 2, "#ff5fc4"); r(2, -2, 3, 6, "#e043a6"); r(8, -5, 4, 1, "#ffa3de"); shades(r, "#d11149"); },
    (r) => { // tracksuit, cap, gold chain
      jacket(r, "#2563eb", "#1b49b4"); r(2, 4, 1, 4, "#fff"); r(21, 4, 1, 4, "#fff"); r(4, 11, 16, 1, "#fff"); chain(r);
      r(4, -4, 15, 4, "#e5322b"); r(6, -5, 11, 1, "#e5322b"); r(17, -1, 8, 2, "#a81f1a"); r(10, -3, 3, 2, "#fff"); },
  ];
  const guest = (c, X, Y, o, frame, dazed) => {
    const r = pen(c, X, Y), O = "#c57b5d", D = "#ad6c53";
    [4, 8, 14, 18].forEach((x, i) => r(x, 12, 2, frame < 0 || (i + frame) % 2 ? 4 : 2, i ? O : D));
    r(4, 0, 16, 12, O); r(0, 4, 24, 4, O); r(4, 0, 2, 12, D); r(0, 4, 2, 4, D);
    if (dazed) { OUTFITS[o](r); r(5, 0, 14, 5, O); r(10, 4, 5, 1, "#6b2f22"); r(13, 5, 2, 2, "#ff7a8a"); [7, 15].forEach((x) => { r(x, 1, 1, 1, "#000"); r(x + 2, 1, 1, 1, "#000"); r(x + 1, 2, 1, 1, "#000"); r(x, 3, 1, 1, "#000"); r(x + 2, 3, 1, 1, "#000"); }); }
    else { r(7, 2, 2, 2, "#000"); r(17, 2, 2, 2, "#000"); OUTFITS[o](r); }
  };

  // ---------- the bouncer (48 x 52), traced from the Dress Code cover ----------
  const SK = "#f2c9a2", HI = "#ffe6c9", SH = "#cf9870", SUIT = "#2a2a32", EDGE = "#494955", DARK = "#1c1c22", CUFF = "#f4f1ea";
  const HEAD = [8, 12, 14, 16, 18, 18, 20, 20, 20, 22, 22, 24, 24, 24, 24, 22];
  const bouncer = (c, X, Y, pose, nod) => {
    const r = pen(c, X, Y);
    r(9, 43, 12, 7, DARK); r(27, 43, 12, 7, DARK); r(6, 49, 15, 3, "#0f0f13"); r(27, 49, 15, 3, "#0f0f13"); r(6, 49, 15, 1, EDGE); r(27, 49, 15, 1, EDGE);
    [[15, 13, 22], [16, 8, 32], [17, 5, 38], [18, 3, 42]].forEach(([y, x, w]) => r(x, y, w, 1, y < 18 ? EDGE : SUIT)); r(2, 19, 44, 21, SUIT); r(4, 40, 40, 4, SUIT); r(23, 34, 1, 10, DARK);
    for (let y = 0; y < 17; y++) { const h = y < 9 ? 8 - (y >> 2) : Math.max(2, 6 - ((y - 8) >> 1)); r(24 - h, 15 + y, h * 2, 1, CUFF); r(24 + h - 1, 15 + y, 1, 1, "#d6d0c4"); r(24 - h - 1, 15 + y, 1, 1, DARK); r(24 + h, 15 + y, 1, 1, DARK); }
    for (let y = 0; y < 18; y++) { r(9 + Math.round(y * .72), 18 + y, 1, 1, EDGE); r(38 - Math.round(y * .72), 18 + y, 1, 1, EDGE); }
    r(22, 15, 3, 3, "#3b2f28"); r(23, 18, 2, 6, "#3b2f28"); r(23, 24, 3, 4, "#3b2f28"); r(24, 28, 1, 2, "#3b2f28");
    r(35, 23, 2, 2, "#ff9f45"); r(10, 36, 6, 1, DARK); r(32, 36, 6, 1, DARK);
    // right arm, or ushering towards the door
    if (pose === "in") { r(40, 18, 6, 8, SUIT); r(43, 20, 9, 7, SUIT); r(43, 20, 9, 1, EDGE); r(52, 20, 2, 7, CUFF); r(54, 20, 6, 6, SK); r(54, 25, 6, 1, SH); }
    else { r(40, 18, 7, 21, DARK); r(40, 20, 1, 19, "#121216"); r(40, 39, 7, 2, CUFF); r(40, 41, 7, 6, SK); r(40, 43, 3, 2, HI); r(41, 46, 6, 1, SH); r(43, 44, 1, 2, SH); r(45, 44, 1, 2, SH); }
    // left arm: resting, wound up, or slapping
    if (pose === "wind") { r(-2, 17, 9, 9, SUIT); r(-4, 4, 7, 16, SUIT); r(-4, 4, 1, 16, EDGE); r(-4, 2, 7, 2, CUFF); r(-5, -6, 9, 8, SK); r(-5, -9, 2, 3, SK); r(-2, -10, 2, 4, SK); r(1, -9, 2, 3, SK); r(4, -4, 2, 3, SK); r(-5, 1, 9, 1, SH); }
    else if (pose === "slap") { r(-12, 19, 18, 8, SUIT); r(-12, 19, 18, 1, EDGE); r(-14, 19, 2, 8, CUFF); r(-22, 18, 8, 9, SK); r(-26, 18, 4, 2, SK); r(-27, 21, 5, 2, SK); r(-26, 24, 4, 2, SK); r(-19, 15, 3, 3, SK); r(-22, 26, 8, 1, SH); }
    else if (pose !== "none") { r(0, 19, 7, 20, SUIT); r(0, 19, 1, 20, EDGE); r(7, 21, 1, 18, DARK); r(0, 39, 7, 2, CUFF); r(0, 41, 7, 6, SK); r(4, 43, 3, 2, HI); r(0, 46, 6, 1, SH); r(1, 44, 1, 2, SH); r(3, 44, 1, 2, SH); }
    // head: egg-shaped, jaw wider than the skull, no neck
    const q = pen(c, X, Y + nod);
    q(10, 6, 3, 5, SK); q(35, 6, 3, 5, SH); q(11, 7, 1, 3, SH);
    HEAD.forEach((w, y) => { q(24 - w / 2, y, w, 1, SK); q(24 + w / 2 - 2, y, 2, 1, SH); });
    q(18, 1, 5, 1, HI); q(16, 2, 5, 2, HI); q(14, 11, 2, 3, HI);
    q(16, 4, 3, 1, "#8a5a3c"); q(19, 5, 2, 1, "#8a5a3c"); q(28, 4, 3, 1, "#8a5a3c"); q(26, 5, 2, 1, "#8a5a3c");
    q(12, 7, 24, 1, "#a8895f");
    [17, 26].forEach((x) => { q(x + 1, 6, 3, 5, "#2a1713"); q(x, 7, 5, 3, "#2a1713"); q(x + 1, 7, 1, 1, "#8d6a5c"); });
    q(22, 9, 4, 2, "#fbd9b6"); q(23, 8, 2, 1, "#fbd9b6"); q(22, 11, 4, 1, SH); q(25, 10, 1, 1, SH);
    q(22, 13, 4, 1, "#9c5a48"); q(21, 14, 1, 1, "#9c5a48"); q(26, 14, 1, 1, "#9c5a48");
    for (let y = 10; y < 17; y += 2) q(36, y, 1, 1, "#e8e8ee"); for (let y = 11; y < 17; y += 2) q(37, y, 1, 1, "#9a9aa6");
  };

  window.drawBouncer = bouncer; // the slot machine borrows him

  // the bouncer lit from the right by the club: colour washes over him in bands, with a bright rim on every edge that faces the door
  const sheet = () => { const c = document.createElement("canvas"); c.width = 96; c.height = 66; return c; };
  const lit = sheet(), rim = sheet(), OX = 30, OY = 12;
  const litBouncer = (X, Y, pose, nod, col, k) => {
    const c = lit.getContext("2d"), m = rim.getContext("2d");
    c.globalCompositeOperation = m.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, 96, 66); m.clearRect(0, 0, 96, 66);
    bouncer(c, OX, OY, pose, nod);
    m.drawImage(lit, 0, 0); m.globalCompositeOperation = "destination-out"; m.drawImage(lit, -2, 0); m.globalCompositeOperation = "source-in"; m.fillStyle = col; m.fillRect(0, 0, 96, 66);
    c.globalCompositeOperation = "source-atop"; c.fillStyle = col;
    [[8, .1], [18, .12], [27, .14], [34, .18], [41, .2]].forEach(([x, a]) => { c.globalAlpha = a * k; c.fillRect(OX + x, 0, 96, 66); });
    c.globalAlpha = .9 * k; c.drawImage(rim, 0, 0);
    // the lights catch in his glasses
    c.fillRect(OX + 20, OY + 8 + nod, 1, 2); c.fillRect(OX + 29, OY + 8 + nod, 1, 2);
    ctx.drawImage(lit, Math.round(X) - OX, Math.round(Y) - OY);
  };

  // ---------- the door (44 x 56 with its frame) ----------
  const DISCO = ["#ff2d92", "#7a3cff", "#00c2ff", "#ff9f0a"];
  const inside = (x, y, t, k) => {
    const r = pen(ctx, x, y), beat = reduce ? 0 : Math.floor(t / 420), a = DISCO[beat % 4], b = DISCO[(beat + 1) % 4], up = (n) => (beat + n) % 2;
    r(0, 0, 36, 50, "#1a0b2b");
    ctx.globalAlpha = .55; for (let i = 0; i < 40; i++) { r(18 - (i >> 1) + (beat % 3) * 3 - 3, 8 + i, 5 + (i >> 1), 1, a); r(16 + (i >> 2), 8 + i, 4 + (i >> 1), 1, b); } ctx.globalAlpha = 1;
    r(17, 0, 1, 4, "#9a9aa6"); r(14, 4, 7, 7, "#c9cbe0"); r(15, 3, 5, 9, "#c9cbe0"); [[15, 5], [18, 4], [16, 8], [19, 9], [20, 6]].forEach(([i, j], n) => r(i, j, 1, 1, (n + beat) % 2 ? "#fff" : a));
    [[2, 0], [12, 1], [23, 0]].forEach(([i, n]) => { const j = 33 - up(n) * 2; r(i, j, 9, 17, "#0b0414"); r(i + 2, j - 7, 6, 7, "#0b0414"); if (up(n)) { r(i - 1, j - 5, 2, 9, "#0b0414"); r(i + 8, j - 5, 2, 9, "#0b0414"); } });
    r(0, 48, 36, 2, a);
  };
  const leaf = (x, y, k, t) => { // hinged on the right, swings inwards
    const w = Math.max(4, Math.round(36 * (1 - k * .89))), l = 36 - w, r = pen(ctx, x + l, y), s = Math.round(k * 3);
    r(0, s, w, 50 - s, "#3a3148"); r(0, s, 1, 50 - s, "#6a5c80"); r(w - 1, s, 1, 50 - s, "#251f30");
    if (w > 16) {
      const m = Math.round(w * .14), f = w - m * 2; r(m, 5 + s, f, 17, "#2b2437"); r(m, 27 + s, f, 17 - s, "#2b2437");
      const gw = Math.round(f * .55), gx = m + ((f - gw) >> 1), beat = reduce ? 0 : Math.floor(t / 420); r(gx, 8 + s, gw, 10, "#0b0414"); ctx.globalAlpha = .75; r(gx + 1, 9 + s, gw - 2, 8, DISCO[beat % 4]); ctx.globalAlpha = 1; r(gx + 2, 10 + s, 2, 1, "#fff");
      r(3, 24 + s, 2, 5, "#ffcc33");
    }
  };
  const frame = (x, y, t) => { // x,y is the doorway's top-left
    const r = pen(ctx, x, y); r(-4, -4, 44, 4, "#57506a"); r(-4, -4, 44, 1, "#7d7596"); r(-4, 0, 4, 50, "#4a435b"); r(-4, 0, 1, 50, "#7d7596"); r(36, 0, 4, 50, "#38324a");
    const on = reduce || t % 5200 > 160, c = on ? "#8ff3ff" : "#2d5a66";
    ctx.globalAlpha = on ? .16 : .05; r(3, -19, 30, 13, "#39d5ee"); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x + 3, y - 18); ctx.scale(2, 2); text(ctx, "CLUB", 0, 0, c); ctx.restore(); r(-2, -7, 40, 1, c);
  };

  // ---------- scene state ----------
  let W = 180, left = 0, on = false, raf = 0, last = 0, rest = 1.2, run = { k: Math.random() < .5 ? "slap" : "in", n: 2 };
  let queue = [], act = null, door = 0, entering = null, fx = [], lastO = -1;
  const doorX = () => W - 64, END = 18, // clear of the card's rounded corner
     bx = () => doorX() - 50, front = () => bx() - 30;
  const pick = () => { let o; do o = Math.floor(Math.random() * OUTFITS.length); while (o === lastO || queue.slice(-3).some((g) => g.o === o)); return (lastO = o); };
  const size = () => 4;
  const layout = () => {
    const card = apps.querySelector(".gcard");
    root.hidden = !card || card.hidden;
    if (root.hidden) return;
    const cr = card.getBoundingClientRect(), rr = root.getBoundingClientRect();
    if (!cr.width) return;
    W = Math.floor(card.offsetWidth / PX); left = Math.ceil(Math.max(0, rr.left + scrollX) / PX);
    cv.width = (W + left) * K; cv.height = H * K; cv.style.width = (W + left) * PX + "px"; cv.style.left = -left * PX + "px";
    while (queue.length < size()) queue.push({ o: pick(), x: front() - queue.length * GAP, w: 0 });
    paint(performance.now());
  };
  const bubble = (s, x, y, col, bg) => { const w = textW(s) + 6; x = Math.round(clamp(x - w / 2, -left + 1, W - w)); const r = pen(ctx, x, y); r(1, 0, w - 2, 11, bg); r(0, 1, w, 9, bg); text(ctx, s, x + 3, y + 3, col); };

  const paint = (t) => {
    ctx.setTransform(K, 0, 0, K, left * K, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(-left, 0, W + left, H);
    const dx = doorX(), dy = FLOOR - 50, r = pen(ctx, 0, 0);
    // pavement and red carpet
    r(-left, FLOOR, W + left - END, 4, "#2a2833"); r(-left, FLOOR, W + left - END, 1, "#4a475a"); r(front() - 6, FLOOR, dx + 42 - front(), 2, "#c4212b"); r(front() - 6, FLOOR, dx + 42 - front(), 1, "#ef4650");
    // layered doorway: club, then whoever just went in, then the door itself, then the frame
    ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, 36, 50); ctx.clip();
    if (door > 0) inside(dx, dy, t, door);
    if (entering && entering.in) guest(ctx, entering.x, FLOOR - 17, entering.o, Math.floor(entering.w / 5) % 2);
    leaf(dx, dy, door, t); ctx.restore(); frame(dx, dy, t);
    if (door > .1) { const c = DISCO[(reduce ? 0 : Math.floor(t / 420)) % 4]; ctx.globalAlpha = .5 * door; r(dx - 20, FLOOR, 56, 2, c); ctx.globalAlpha = .28 * door; r(dx - 58, FLOOR, 38, 2, c); ctx.globalAlpha = .09 * door; for (let i = 0; i < 5; i++) r(dx - 14 - i * 11, dy + 4 + i * 5, 14 + i * 11, 46 - i * 5, c); ctx.globalAlpha = 1; }
    // rope post behind the queue, guests, bouncer in front
    for (let i = queue.length - 1; i >= 0; i--) { const g = queue[i], bob = g.moving || reduce ? 0 : Math.sin(t / 380 + g.o * 2) > .5 ? 1 : 0; guest(ctx, g.x, FLOOR - 16 - bob, g.o, g.moving ? Math.floor(g.w / 5) % 2 : -1); }
    if (entering && !entering.in) guest(ctx, entering.x, FLOOR - 16, entering.o, Math.floor(entering.w / 5) % 2);
    const pose = act && act.k === "slap" ? (act.t < .3 ? "wind" : act.t < .62 ? "slap" : "rest") : act && act.k === "in" && act.t < 1 ? "in" : "rest";
    const nod = act && act.k === "in" && act.t < .5 ? (Math.floor(act.t / .12) % 2) : !act && !reduce && t % 2600 > 2200 ? 1 : 0;
    litBouncer(bx(), FLOOR - 52, pose, nod, DISCO[(reduce ? 0 : Math.floor(t / 420)) % 4], door);
    fx.forEach((f) => {
      if (f.s) bubble(f.s, f.x, f.y, f.col, f.bg);
      else if (f.note) { const n = pen(ctx, f.x, f.y); n(0, 4, 3, 2, f.col); n(2, 0, 1, 5, f.col); n(3, 0, 2, 2, f.col); }
      else { const n = pen(ctx, f.x, f.y); n(1, 0, 1, 3, f.col); n(0, 1, 3, 1, f.col); }
    });
  };

  // a slapped guest leaves the scene and drops all the way down to the bottom of the page
  const foot = document.querySelector("footer") || document.querySelector("main");
  // the heap: up to eight sit there, faces to the front, with a sign that says why
  const SEATS = [[-69, 0, -9], [-23, 0, 5], [23, 0, -4], [69, 0, 10], [-46, 30, 7], [0, 30, -6], [46, 30, 9], [2, 60, -5]], ORDER = [1, 2, 5, 0, 3, 4, 6, 7], TALL = [8, 6, 6, 5, 8, 8, 10, 7, 6, 5];
  const heap = document.createElement("div"), seats = document.createElement("div"), pile = []; heap.className = "club-pile"; heap.setAttribute("aria-hidden", "true"); heap.appendChild(seats); foot.appendChild(heap);
  { const c = document.createElement("canvas"); c.width = 40; c.height = 40; c.style.cssText = "left:190px;bottom:0;width:80px;height:80px"; const r = pen(c.getContext("2d"), 0, 0);
    r(18, 20, 4, 20, "#57506a"); r(18, 20, 1, 20, "#7d7596"); r(0, 1, 40, 20, "#7a1029"); r(1, 0, 38, 22, "#7a1029"); r(1, 1, 38, 20, "#d8273f"); r(1, 1, 38, 1, "#ff7a80"); text(c.getContext("2d"), "NOT ON", 20 - (textW("NOT ON") >> 1), 4, "#fff"); text(c.getContext("2d"), "THE LIST", 20 - (textW("THE LIST") >> 1), 12, "#fff"); seats.appendChild(c); }
  const seatFor = () => { const used = pile.map((p) => p.seat).concat(falling); const free = ORDER.find((i) => !used.includes(i)); return free == null ? pile[0].seat : free; }, falling = [];
  const sit = (o, seat, land) => {
    const old = pile.findIndex((p) => p.seat === seat); if (old >= 0) pile.splice(old, 1)[0].el.remove();
    const el = document.createElement("i"), c = document.createElement("canvas"), g = c.getContext("2d"), [x, up, a] = SEATS[seat]; c.width = c.height = 34; guest(g, 5, 13, o, -1, true); g.clearRect(0, 27, 34, 7); c.style.cssText = "left:0;top:0;width:68px;height:68px";
    el.className = "ko" + (land ? " land" : ""); el.style.cssText = "left:" + (94 + x) + "px;bottom:" + (up - 14) + "px;z-index:" + (3 - up / 30) + ";--a:" + a + "deg;--s:" + (22 - TALL[o] * 2) + "px;--w:" + -seat * .7 + "s"; el.appendChild(c); seats.appendChild(el); pile.push({ el, seat }); if (land) setTimeout(() => el.classList.remove("land"), 360);
  };
  // the contact icons: hover one and a guest pops up behind the box, holding its name on a sign
  { const box = document.querySelector(".contact"), peek = document.createElement("div"), c = document.createElement("canvas"); peek.className = "peek"; peek.setAttribute("aria-hidden", "true"); peek.appendChild(c); let at = null;
    const place = () => { if (at) peek.style.left = at.getBoundingClientRect().left + at.offsetWidth / 2 - box.getBoundingClientRect().left + "px"; };
    const up = (a, o) => {
      const s = a.querySelector(".tip").textContent.toUpperCase().replace(/[^A-Z.! -]/g, ""), w = Math.max(38, textW(s) + 10) & ~1, g = c.getContext("2d"), X = (w >> 1) - 12, Y = 20, [l, d] = o === 9 ? ["#2563eb", "#1b49b4"] : ["#f3f1f7", "#d2cde0"];
      c.width = w; c.height = 31; c.style.width = peek.style.width = w * 2 + "px"; c.style.height = "62px"; const r = pen(g, 0, 0);
      guest(g, X, Y, o, 0); r(X, 13, 3, 12, d); r(X + 21, 13, 3, 12, l); r(X, 10, 3, 4, "#c57b5d"); r(X + 21, 10, 3, 4, "#c57b5d");
      r(1, 0, w - 2, 13, "#8a5a12"); r(0, 1, w, 11, "#8a5a12"); r(1, 0, w - 2, 1, "#ffe08a"); r(1, 1, w - 2, 11, "#e0a630"); r(2, 2, w - 4, 9, "#1d0a14"); text(g, s, (w - textW(s)) >> 1, 4, "#ffc94d"); r(X, 11, 3, 2, "#c57b5d"); r(X + 21, 11, 3, 2, "#c57b5d");
      at = a; place(); peek.classList.add("up");
    };
    const down = () => peek.classList.remove("up");
    if (box) { box.appendChild(peek); box.querySelectorAll(".icon-btn").forEach((a, i) => { const o = i ? 8 : 9; a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") up(a, o); }); a.addEventListener("pointerleave", down); a.addEventListener("focus", () => { if (a.matches(":focus-visible")) up(a, o); }); a.addEventListener("blur", down); }); if (window.ResizeObserver) new ResizeObserver(place).observe(box); } }
  [4, 7, 8, 0, 6].forEach((o, i) => sit(o, ORDER[i])); // a few who came too early
  const launch = (g) => {
    if (reduce) return;
    const e = document.createElement("canvas"); e.width = 34; e.height = 34; e.className = "club-faller"; guest(e.getContext("2d"), 5, 13, g.o, -1, true);
    document.body.appendChild(e);
    const b = cv.getBoundingClientRect(), S = 34 * PX;
    let x = b.left + scrollX + (g.x + left - 5) * PX, y = b.top + scrollY + (FLOOR - 29) * PX, vx = -150, vy = -430, a = 0, l = performance.now();
    const va = -(420 + Math.random() * 260), seat = seatFor(); falling.push(seat);
    const step = (t) => {
      const dt = Math.min(.034, (t - l) / 1000); l = t;
      vy = Math.min(1150, vy + 1300 * dt); vx *= 1 - 1.3 * dt; x = Math.max(4, x + vx * dt); y += vy * dt; a += va * dt;
      const home = seats.getBoundingClientRect(), to = SEATS[seat], end = home.bottom + scrollY - to[1] - 45; x += (home.left + scrollX + 94 + to[0] - S / 2 - x) * Math.min(1, dt * 1.1);
      if (y < end) { e.style.transform = `translate(${x}px,${y}px) rotate(${a}deg)`; return requestAnimationFrame(step); }
      e.remove(); falling.splice(falling.indexOf(seat), 1); sit(g.o, seat, true);
    };
    requestAnimationFrame(step);
  };

  const ready = () => !act && !entering && queue.length && Math.abs(queue[0].x - front()) < 1;
  // random runs: two let-ins, three slaps, one let-in, two slaps...
  const next = () => {
    if (!run.n) run = { k: run.k === "slap" ? "in" : "slap", n: 1 + Math.floor(Math.random() * 3) };
    run.n--; act = { k: run.k, t: 0 }; rest = .5 + Math.random() * .9;
  };

  const tick = (t) => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!reduce && ready() && (rest -= dt) <= 0) next();
    if (act) {
      const was = act.t; act.t += dt;
      const hit = (s) => was < s && act.t >= s;
      if (act.k === "slap") {
        if (hit(.34)) {
          const g = queue.shift(); launch(g);
          fx.push({ s: ["BONK!", "NOPE!", "SLAP!"][Math.floor(Math.random() * 3)], x: front() + 6, y: 27, col: "#fff", bg: "#d8273f", life: .8, vy: -5 });
          for (let i = 0; i < 9; i++) fx.push({ x: front() + 12, y: FLOOR - 16, vx: (Math.random() - .7) * 90, vy: -30 - Math.random() * 60, g: 150, col: i % 2 ? "#ffd60a" : "#fff", life: .55 });
        }
        if (act.t > .85) act = null;
      } else {
        if (hit(.25)) fx.push({ s: ["OK.", "COOL.", "IN!"][Math.floor(Math.random() * 3)], x: front() + 6, y: 27, col: "#0b2a12", bg: "#7dff8a", life: .9, vy: -5 });
        if (hit(.4)) { entering = queue.shift(); entering.w = 0; }
        if (act.t > 1.1) act = null;
      }
    }
    // door: opens for a guest, shuts behind them
    const want = entering && !entering.done ? 1 : 0;
    door = clamp(door + (want ? dt / .45 : -dt / .4), 0, 1);
    if (entering) {
      const e = entering, dx = doorX();
      if (!e.done && !(e.x > dx - 16 && door < 1)) { e.x += 62 * dt; e.w += 62 * dt; }
      if (e.x > dx - 6) e.in = true;
      if (e.x > dx + 6) e.done = true;
      if (door > .6 && Math.random() < dt * 5) fx.push({ note: 1, x: dx + 4 + Math.random() * 12, y: FLOOR - 34, vx: -10 - Math.random() * 14, vy: -14, col: DISCO[Math.floor(Math.random() * 4)], life: 1.3 });
      if (e.done && door === 0) entering = null;
    }
    // queue shuffles forward, new guests walk in from the side of the screen
    queue.forEach((g, i) => { const to = front() - i * GAP; g.moving = to - g.x > .5; if (g.moving) { const d = Math.min(to - g.x, 58 * dt); g.x += d; g.w += d; } else g.x = to; });
    if (queue.length < size()) { const tail = queue[queue.length - 1]; if (!tail || tail.x > -left - 26 + GAP) queue.push({ o: pick(), x: -left - 26, w: 0 }); }
    fx = fx.filter((f) => (f.life -= dt) > 0); fx.forEach((f) => { f.x += (f.vx || 0) * dt; f.vy += (f.g || 0) * dt; f.y += (f.vy || 0) * dt; });
    paint(t);
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  const play = () => { last = performance.now(); raf = requestAnimationFrame(tick); };

  document.addEventListener("click", (e) => { if (e.target.closest(".lang,.seg")) requestAnimationFrame(layout); });
  layout();
  new ResizeObserver(layout).observe(apps); addEventListener("resize", layout);
  new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; if (on && !raf) play(); }, { rootMargin: "80px" }).observe(root);
})();

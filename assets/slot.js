// "Gamble my hiring": a slot machine that always ends on three of a kind.
// Every spin picks a SCRIPT (see below): the reels lose first, then something puts them right.
(function () {
  const cv = document.querySelector(".slot-cv"), btn = document.getElementById("slot-go"), msg = document.getElementById("slot-msg");
  if (!cv || !btn) return;
  const W = 240, H = 206, TOP = 10, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches, say = (s) => (typeof tr === "function" ? tr(s) : s);
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const layer = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // ---- 5 x 7 letters ----
  const FONT = { A: "7E1111117E", B: "7F49494936", C: "3E41414122", D: "7F4141221C", E: "7F49494941", F: "7F09090901", G: "3E4149497A", H: "7F0808087F", I: "00417F4100", J: "2040413F01", K: "7F08142241", L: "7F40404040", M: "7F020C027F", N: "7F0408107F", O: "3E4141413E", P: "7F09090906", Q: "3E4151215E", R: "7F09192946", S: "4649494931", T: "01017F0101", U: "3F4040403F", V: "1F2040201F", W: "3F4038403F", X: "6314081463", Y: "0708700807", Z: "6151494543", "-": "0808080808", "!": "00005F0000", "?": "0201510906", ".": "0060600000", "=": "1414141414", " ": "0000000000" };
  const text = (g, s, x, y, c, k) => { k = k || 1; g.fillStyle = c; for (const ch of s) { const f = FONT[ch] || FONT[" "]; for (let i = 0; i < 5; i++) { const b = parseInt(f.substr(i * 2, 2), 16); for (let j = 0; j < 7; j++) if (b >> j & 1) g.fillRect(x + i * k, y + j * k, k, k); } x += 6 * k; } };

  // ---- symbols, 36 x 36 ----
  const S = 36, sym = {};
  const shape = (g, inside, paint, edge) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (inside(x, y)) box(g, x, y, 1, 1, paint(x, y)); else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) box(g, x, y, 1, 1, edge); } };
  const ball = (g, cx, cy, rx, ry, pal, edge) => shape(g, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, (x, y) => { const l = -(x - cx) / rx * .6 - (y - cy) / ry * .8; return pal[l > .62 ? 0 : l > .2 ? 1 : l > -.4 ? 2 : 3]; }, edge);
  const clawd = (g, x, y, k, o) => { // the orange one: 12 x 8 blocks
    o = o || {}; const f = o.flip, r = (a, b, w, h, c) => box(g, Math.round(x) + (f ? 12 - a - w : a) * k, Math.round(y) + b * k, w * k, h * k, c), O = "#c57b5d", D = "#a5644b", up = o.up ? 2 : 0;
    [2, 4, 7, 9].forEach((a, i) => r(a, 6, 1, o.air ? 1 : o.step == null ? 2 : (i + o.step) % 2 ? 2 : 1, a === 9 ? D : O));
    r(2, 0, 8, 6, O); r(9, 0, 1, 6, D); r(0, 2 - up, 2, 2, O); r(10, 2 - up, 2, 2, D); if (o.shut) { r(3, 2, 1, .5, "#000"); r(7, 2, 1, .5, "#000"); } else { r(3, 1, 1, 1, "#000"); r(7, 1, 1, 1, "#000"); }
  };
  const draw = {
    seven: (g) => { const m = (x, y) => (y >= 5 && y <= 12 && x >= 6 && x <= 29) || (x >= 6 && x <= 9 && y > 12 && y <= 15) || (y > 12 && y <= 31 && x >= 20 - (y - 13) * .5 && x <= 29 - (y - 13) * .55); shape(g, m, () => "#5c0a14", "#5c0a14"); shape(g, (x, y) => m(x, y), (x, y) => (!m(x - 1, y) || !m(x, y - 1) ? "#ffd45e" : !m(x + 1, y) || !m(x, y + 1) ? "#b97a16" : y < 8 ? "#ff6b6b" : y < 18 ? "#ea2c3d" : "#c0182a"), null); },
    cherry: (g) => { for (let y = 7; y < 22; y++) { const u = (y - 7) / 15; box(g, Math.round(21 - u * u * 10), y, 2, 1, "#4c8a34"); box(g, Math.round(21 + u * 4), y, 2, 1, "#3a6d28"); } ball(g, 27, 8, 6, 3, ["#a5e27a", "#6cc24a", "#4c9a36", "#357026"], "#1f4a18"); const p = ["#ff9a9a", "#f0394a", "#cc1a30", "#8e0e22"]; ball(g, 11, 25, 7, 7, p, "#4d0713"); ball(g, 25, 27, 7, 7, p, "#4d0713"); box(g, 8, 21, 2, 2, "#ffe3e3"); box(g, 22, 23, 2, 2, "#ffe3e3"); },
    gem: (g) => { const m = (x, y) => (y >= 8 && y <= 14 && Math.abs(x - 17.5) <= 9 + (y - 8) * .9) || (y > 14 && y <= 31 && Math.abs(x - 17.5) <= (31.5 - y) * .92); shape(g, m, (x, y) => { const d = x - 17.5; if (y <= 14) return d < -8 ? "#8ceaff" : d < -1 ? "#dffaff" : d < 7 ? "#7fdcf7" : "#3cb1dc"; const e = d / ((32 - y) * .92); return e < -.45 ? "#58ccf0" : e < .05 ? "#b4f1ff" : e < .5 ? "#38a9da" : "#1c78b0"; }, "#0c3f66"); box(g, 9, 14, 18, 1, "#f0fdff"); box(g, 12, 10, 3, 1, "#fff"); },
    bell: (g) => { const w = (y) => (y < 9 ? 3.5 : y < 24 ? 4.5 + Math.sqrt((y - 8) * 3.2) : y < 28 ? 12.5 + (y - 24) * .5 : 0); ball(g, 17.5, 29, 3.4, 3, ["#ffe9a0", "#d99a1f", "#a86c10", "#7a4b08"], "#4e2f05"); shape(g, (x, y) => y >= 6 && y < 28 && Math.abs(x - 17.5) <= w(y), (x, y) => { const e = (x - 17.5) / w(y); if (y === 23 || y === 24) return "#a86c10"; return e < -.55 ? "#ffdf7a" : e < -.25 ? "#fff3c4" : e < .3 ? "#fcc53c" : e < .7 ? "#e09d1e" : "#b87512"; }, "#4e2f05"); },
    lemon: (g) => { shape(g, (x, y) => { const a = (x - 17.5) * .94 + (y - 19) * -.34, b = (x - 17.5) * .34 + (y - 19) * .94; return (a / 13) ** 2 + (b / 9) ** 2 <= 1 || (Math.abs(a) < 16 && Math.abs(b) < 2.6 - (Math.abs(a) - 12) * .3 && Math.abs(a) > 10); }, (x, y) => { const l = -(x - 17.5) / 15 - (y - 19) / 10; return l > .75 ? "#fffbd0" : l > .2 ? "#ffe95c" : l > -.6 ? "#f6cf1f" : "#cc9a10"; }, "#6b4e06"); [[14, 20], [20, 17], [22, 22], [17, 24]].forEach(([x, y]) => box(g, x, y, 1, 1, "#d9ab14")); },
    no: (g) => { shape(g, (x, y) => { const d = Math.hypot(x - 17.5, y - 17.5); return d <= 16 && d > 12.6; }, (x, y) => (y < 14 ? "#e23a4b" : "#b81b30"), null); box(g, 4, 10, 28, 16, "#b81b30"); box(g, 5, 11, 26, 14, "#f6efe0"); text(g, "NO", 7, 11, "#c81f34", 2); },
    letter: (g) => { box(g, 2, 8, 32, 22, "#5d6377"); box(g, 3, 9, 30, 20, "#ffffff"); for (let i = 0; i < 15; i++) { box(g, 3 + i, 9 + Math.round(i * .72), 1, 1, "#8a91a6"); box(g, 32 - i, 9 + Math.round(i * .72), 1, 1, "#8a91a6"); box(g, 3 + i, 28 - Math.round(i * .5), 1, 1, "#d3d7e2"); box(g, 32 - i, 28 - Math.round(i * .5), 1, 1, "#d3d7e2"); } ball(g, 17.5, 20, 6, 6, ["#ff7a7a", "#e23a4b", "#c81f34", "#94142a"], "#5c0a14"); for (let i = 0; i < 5; i++) { box(g, 15 + i, 18 + i, 2, 1, "#fff"); box(g, 19 - i, 18 + i, 2, 1, "#fff"); } },
    clawd: (g) => clawd(g, 0, 6, 3),
  };
  for (const k in draw) { const [c, g] = layer(S, S); draw[k](g); sym[k] = c; }
  // on the strip every good symbol comes right after a bad one, so one nudge is enough
  const STRIP = ["no", "seven", "lemon", "cherry", "letter", "gem", "no", "bell", "lemon", "clawd"], N = STRIP.length, GOOD = [1, 3, 5, 7, 9];

  // ---- the machine ----
  const WX = [46, 90, 134], WY = 82, WW = 40, WH = 54, CY = WY + WH / 2, PITCH = 42, LEDGE = 143, FLOOR = 192;
  const [cab, c] = layer(W, H);
  const tube = (x, y, w, h, pal) => { for (let i = 0; i < w; i++) { const e = i / w; box(c, x + i, y, 1, h, pal[e < .03 ? 1 : e < .1 ? 0 : e < .32 ? 1 : e < .78 ? 2 : e < .95 ? 3 : 4]); } };
  const RED = ["#ff7b77", "#e0384a", "#c2203a", "#96142f", "#650a22"], GOLD = ["#fff2b8", "#ffd45e", "#e6ac34", "#b97a16", "#7d4e0b"], CHROME = ["#ffffff", "#dfe4ee", "#aab2c4", "#79829a", "#4b5268"];
  tube(20, 178, 180, 14, CHROME); tube(20, 177, 180, 1, ["#fff", "#fff", "#fff", "#dfe4ee", "#aab2c4"]); tube(24, 183, 172, 9, ["#3a3f52", "#2b2f3f", "#222533", "#191b26", "#12131b"]);
  tube(30, 54, 160, 124, RED); tube(30, 54, 3, 124, GOLD); tube(187, 54, 3, 124, GOLD);
  for (let y = 0; y < 38; y++) { const cut = y < 10 ? Math.round(10 - Math.sqrt(100 - (10 - y) ** 2)) : 0; tube(28 + cut, 20 + y, 164 - cut * 2, 1, GOLD); }
  for (let y = 0; y < 32; y++) { const cut = y < 7 ? Math.round(7 - Math.sqrt(49 - (7 - y) ** 2)) : 0; box(c, 31 + cut, 23 + y, 158 - cut * 2, 1, y < 3 ? "#1c0710" : y > 27 ? "#3d1022" : "#2c0a18"); }
  text(c, "HIRE-O-MATIC", 39, 33, "#6b1020", 2); text(c, "HIRE-O-MATIC", 38, 32, "#ffe9a8", 2);
  for (let i = 0; i < 12 * 12; i++) for (let j = 7; j < 14; j++) { const d = c.getImageData(38 + i, 32 + j, 1, 1).data; if (d[0] === 255 && d[1] === 233) box(c, 38 + i, 32 + j, 1, 1, j > 10 ? "#f09a2c" : "#ffc848"); }
  tube(42, 61, 136, 15, GOLD); box(c, 44, 63, 132, 11, "#140a06");
  WX.forEach((x) => { tube(x - 4, WY - 4, WW + 8, WH + 8, GOLD); box(c, x - 1, WY - 1, WW + 2, WH + 2, "#3b2408"); c.clearRect(x, WY, WW, WH); });
  for (let i = 0; i < 5; i++) { box(c, 36 + i, CY - 4 + i, 1, 9 - i * 2, "#ffe27a"); box(c, 183 - i, CY - 4 + i, 1, 9 - i * 2, "#ffe27a"); }
  tube(24, LEDGE, 172, 2, ["#fff", "#fff", "#f2f5fa", "#dfe4ee", "#aab2c4"]); tube(24, LEDGE + 2, 172, 4, CHROME); tube(30, LEDGE + 6, 160, 2, ["#96142f", "#7a1029", "#650a22", "#50081b", "#3d0614"]);
  tube(42, 153, 136, 13, GOLD); box(c, 44, 155, 132, 9, "#2c0a18");
  tube(74, 168, 72, 12, CHROME); box(c, 77, 170, 66, 9, "#0c0d14"); box(c, 77, 177, 66, 2, "#23263a");
  [[35, 150], [184, 150], [35, 170], [184, 170]].forEach(([x, y]) => { box(c, x, y, 2, 2, "#ffe9a8"); box(c, x + 1, y + 1, 1, 1, "#7d4e0b"); });
  tube(190, 104, 9, 22, CHROME); box(c, 192, 107, 5, 16, "#3a3f52");
  const BULBS = []; for (let x = 36; x <= 184; x += 8) BULBS.push([x, 21], [x, 55]); for (let y = 29; y <= 50; y += 7) BULBS.push([28, y], [190, y]);

  // ---- state ----
  const pos = [1, 3, 5].map((v) => v + N * 2); // starts on 7, cherry, diamond
  let T = 0, lever = 0, shake = 0, dark = 0, led = "idle", win = 0, busy = false, spins = 0, order = [], card = null, guy = null, eyes = 0, key = null, lastT = 0;
  const speed = [0, 0, 0], bits = [], jobs = [];
  const LED = { idle: "PULL THE LEVER", spin: "GOOD LUCK!", hmm: "HMM...", win: "HIRED!  HIRED!" };
  const tween = (ms, fn, ease) => new Promise((done) => jobs.push({ t: 0, ms, fn: (u) => fn(ease ? ease(u) : u), done }));
  const wait = (ms) => tween(ms, () => {}), io = (u) => (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);
  const spinReel = (i, idx, ms, turns) => { const a = pos[i], b = Math.floor(a / N) * N + turns * N + idx, last = [a]; return tween(ms, (u) => { const e = u < .86 ? 1.012 * (1 - (1 - u / .86) ** 2.6) : 1 + .012 * Math.cos((u - .86) / .14 * Math.PI / 2) * (1 - (u - .86) / .14); pos[i] = a + (b - a) * Math.min(1.02, e); speed[i] = pos[i] - last[0]; last[0] = pos[i]; if (u >= 1) { pos[i] = b % N + N * 2; speed[i] = 0; } }); };
  const nudge = (i, by, ms, ease) => { const a = pos[i]; return tween(ms, (u) => { pos[i] = a + by * u; if (u >= 1) pos[i] = Math.round(a + by); }, ease || ((u) => 1 - (1 - u) ** 3 * Math.cos(u * 7))); };
  const jolt = (n) => tween(260, (u) => { shake = n * (1 - u); });
  const walk = (x, ms) => { const a = guy.x; guy.flip = x < a; return tween(ms, (u) => { guy.x = a + (x - a) * u; guy.step = u >= 1 ? null : (T * 9 | 0) % 2; }); };
  const hop = (x, y, h, ms) => { const a = guy.x, b = guy.y; guy.air = true; return tween(ms, (u) => { guy.x = a + (x - a) * u; guy.y = b + (y - b) * u - Math.sin(u * Math.PI) * h; if (u >= 1) guy.air = false; }); };
  const enter = async () => { guy = { x: W + 2, y: FLOOR - 24 }; await walk(202, 500); await hop(156, LEDGE - 24, 26, 420); };
  const leave = async () => { await walk(158, 380); await hop(203, FLOOR - 24, 14, 460); await walk(W + 4, 420); guy = null; };
  const look = async () => { guy.flip = true; await wait(300); guy.flip = false; await wait(300); guy.shut = true; await wait(110); guy.shut = false; };
  const spin = (t, bad) => Promise.all([spinReel(0, bad && bad[0] != null ? bad[0] : t, 1300, 2), spinReel(1, bad && bad[1] != null ? bad[1] : t, 1900, 3), spinReel(2, bad ? bad[2] : t, 2700, 4)]);

  // ---- what can "happen" on a spin. t = the symbol that has to win ----
  const SCRIPTS = {
    push: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); await enter(); await walk(136, 420); await look(); guy.up = true; await wait(160); await Promise.all([hop(136, LEDGE - 24, 16, 420), wait(150).then(() => Promise.all([nudge(2, 1, 420), jolt(2)]))]); guy.up = false; return leave; },
    slip: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(900); await nudge(2, .25, 500, io); await wait(420); await nudge(2, .2, 350, io); await wait(350); const p = pos[2]; await nudge(2, Math.round(p + .5) - p, 520, io); },
    dark: async (t) => { await spin(t, [(t + 1) % N, null, (t + 5) % N]); led = "hmm"; await wait(750); await tween(120, (u) => { dark = (u * 6 | 0) % 2 ? .4 : 1; }); dark = 1; await wait(350); eyes = 1; await wait(600); eyes = 0; shake = 1; pos[0] = pos[1] = pos[2] = t + N * 2; await wait(350); shake = 0; await tween(260, (u) => { dark = (u * 7 | 0) % 2 ? .75 : .25; }); dark = 0; },
    kick: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); guy = { x: 92, y: -36, air: true }; const a = guy.y; await tween(360, (u) => { guy.y = a + (-4 - a) * u * u; }); guy.air = false; await Promise.all([jolt(3), nudge(2, .3, 260)]); await wait(260); guy.up = true; await hop(92, -4, 3, 300); guy.up = false; const p = pos[2]; await Promise.all([jolt(5), nudge(2, Math.round(p + .5) - p, 520)]); return async () => { const y = guy.y; guy.air = guy.up = true; await tween(380, (u) => { guy.y = y - 34 * u * u; }); guy = null; }; },
    card: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); guy = { x: W + 2, y: FLOOR - 24 }; card = { s: STRIP[t], held: true }; await walk(202, 550); await hop(156, LEDGE - 24, 26, 420); await walk(136, 480); await look(); await hop(136, LEDGE - 24, 9, 260); card = { s: STRIP[t], y: 0 }; await jolt(2); return leave; },
    fair: async (t) => { await spin(t); },
  };
  const LINES = {
    push: "The orange one doesn't work here. It still counts, so you have to hire me.", slip: "The last reel slipped a little. It still counts, so you have to hire me.", dark: "Sorry about the power cut. Anyway, three of a kind. You have to hire me.",
    kick: "It just needed a little kick. You have to hire me.", card: "Looks like a real one to me. You have to hire me.", fair: "Won fair and square. When do I start?",
  };
  const show = () => { if (!key) return; msg.textContent = say(LINES[key]) + (spins >= 5 && spins % 5 === 0 ? " " + say("You've lost {n} times now. Just write to me.").replace("{n}", spins) : ""); btn.textContent = say("Try to beat me again"); };
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(() => { if (!busy) show(); paintStill(); })));

  async function play() {
    if (busy) return; busy = true; btn.setAttribute("aria-disabled", "true"); msg.textContent = "\u2026"; win = 0; led = "spin"; card = null; start();
    if (!order.length) order = spins ? ["slip", "dark", "kick", "card", "fair", "push"].filter((k) => k !== key).sort(() => Math.random() - .5) : ["push"];
    const k = order.shift(), t = spins ? GOOD.filter((g) => g !== lastT)[Math.random() * 4 | 0] : 1; lastT = t;
    let after = null;
    if (reduce) { pos[0] = pos[1] = pos[2] = t + N * 2; } else {
      tween(620, (u) => { lever = u < .4 ? io(u / .4) : 1 - io((u - .4) / .6); }); await wait(230);
      after = await SCRIPTS[k](t);
    }
    key = k; spins++; led = "win"; win = T + .001;
    document.getElementById("slot-me").textContent = spins; document.getElementById("slot-hire").hidden = false; show();
    if (!reduce) for (let i = 0; i < 46; i++) bits.push(i < 24 ? { x: 84 + Math.random() * 52, y: 172, vx: (Math.random() - .5) * 95, vy: -30 - Math.random() * 90, coin: true, d: i * .035, a: 0 } : { x: 30 + Math.random() * 160, y: 18, vx: (Math.random() - .5) * 70, vy: -20 - Math.random() * 40, c: ["#ff453a", "#ffd60a", "#30d158", "#0a84ff", "#ff9f0a"][i % 5], d: Math.random() * .4, a: 0 });
    if (after) await after(); else if (!reduce) await wait(500);
    busy = false; btn.removeAttribute("aria-disabled"); if (reduce) paintStill();
  }

  // ---- drawing ----
  function paint(dt) {
    ctx.setTransform(1, 0, 0, 1, 0, TOP); ctx.clearRect(0, -TOP, W, H);
    const sx = shake ? Math.round((Math.random() - .5) * shake * 2) : 0, sy = shake ? Math.round((Math.random() - .5) * shake) : 0; ctx.translate(sx, sy);
    // reels
    WX.forEach((x, i) => {
      box(ctx, x, WY, WW, WH, "#f6efe0"); ctx.save(); ctx.beginPath(); ctx.rect(x, WY, WW, WH); ctx.clip();
      const p = pos[i], v = Math.min(3, Math.abs(speed[i]) * 8), bob = win && !speed[i] ? Math.round(Math.abs(Math.sin((T - win) * 6 - i * .5)) * -3 * Math.max(0, 1 - (T - win) / 3)) : 0;
      for (let k = Math.floor(p) - 1; k <= Math.floor(p) + 2; k++) { const y = CY - S / 2 + (p - k) * PITCH + bob, im = sym[STRIP[((k % N) + N) % N]]; if (v > .6) { ctx.globalAlpha = .4; for (const o of [-v * 2, 0, v * 2]) ctx.drawImage(im, x + 2, Math.round(y + o)); ctx.globalAlpha = 1; } else ctx.drawImage(im, x + 2, Math.round(y)); }
      for (let y = 0; y < WH; y++) { const a = Math.abs((y + .5) / WH * 2 - 1) ** 3 * .72; if (a > .02) box(ctx, x, WY + y, WW, 1, `rgba(40,20,10,${a.toFixed(2)})`); }
      ctx.restore();
    });
    if (card && !card.held) paper(136, WY + 7, card.s, true);
    ctx.drawImage(cab, 0, 0);
    // bulbs run around the sign, and all flash on a win
    BULBS.forEach(([x, y], i) => { const on = win && T - win < 3.5 ? (T * 7 | 0) % 2 === 0 : (i - (T * (busy ? 12 : 4) | 0) % 4 + 400) % 4 < 2; box(ctx, x - 1, y - 1, 3, 3, on ? "#ffe27a" : "#8a5a18"); if (on) box(ctx, x - 1, y - 1, 2, 2, "#fffbe2"); });
    // display and rule
    const s = say(LED[led]).toUpperCase(), w = s.length * 6 - 1; if (led !== "win" || (T * 5 | 0) % 3) text(ctx, s, 110 - (w >> 1), 65, led === "win" ? "#7dff8a" : "#ffb52e");
    const rule = say("THREE ALIKE = HIRED"); text(ctx, rule, 110 - ((rule.length * 6 - 1) >> 1), 156, "#ffd98a");
    // lever
    const a = -1.15 + lever * 2, lx = 199 + Math.cos(a) * 13, ly = 115 + Math.sin(a) * 44; for (let i = 0; i <= 44; i++) { const u = i / 44, x = Math.round(196 + (lx - 196) * u), y = Math.round(115 + (ly - 115) * u); box(ctx, x, y, 1, 1, "#ffffff"); box(ctx, x + 1, y, 2, 1, "#b7bfd0"); box(ctx, x + 3, y, 1, 1, "#69718a"); }
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 52) { const l = -x - y; box(ctx, Math.round(lx) + 1 + x, Math.round(ly) + y, 1, 1, l > 6 ? "#ffb3ae" : l > 1 ? "#ff5a55" : l > -6 ? "#dc2436" : "#8e0e22"); }
    if (dark) { ctx.globalCompositeOperation = "source-atop"; box(ctx, -9, -TOP - 9, W + 18, H + 18, `rgba(0,0,0,${dark * .94})`); ctx.globalCompositeOperation = "source-over"; if (eyes) { const x = Math.round(150 + Math.sin(T * 5) * 5); box(ctx, x, LEDGE - 21, 4, 4, "#fff"); box(ctx, x + 12, LEDGE - 21, 4, 4, "#fff"); } }
    if (guy) { clawd(ctx, guy.x, guy.y, 3, card && card.held ? Object.assign({}, guy, { up: true }) : guy); if (card && card.held) paper(guy.x, guy.y - 39, card.s, false); }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; if ((b.d -= dt) > 0) continue; b.a += dt; b.vy += (b.coin ? 320 : 90) * dt; if (!b.coin) b.vx *= 1 - dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.coin && b.y > FLOOR - 4 && b.vy > 0) { b.y = FLOOR - 4; b.vy *= -.35; b.vx *= .6; } if (b.a > (b.coin ? 2.2 : 3) || b.y > H) { bits.splice(i, 1); continue; }
      const x = Math.round(b.x), y = Math.round(b.y); if (b.coin) { const q = Math.abs(Math.cos(b.a * 9 + b.vx)) > .5 || b.a > 1.5 ? 5 : 3; box(ctx, x, y - 1, q, 5, "#b97a16"); box(ctx, x, y - 1, q - 1, 4, "#ffd45e"); box(ctx, x + 1, y, 1, 2, "#fff6d0"); } else box(ctx, x, y, 2, Math.sin(b.a * 9 + b.vx) > 0 ? 3 : 1, b.c); }
  }
  // the "real" symbol, drawn on a note and taped on
  function paper(x, y, s, tape) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < 40; j++) { const o = tape ? Math.round((j - 20) * -.07) : 0; box(ctx, x + o, y + j, 36, 1, j === 39 ? "#c9b45a" : "#ffef9c"); ctx.drawImage(sym[s], 0, j - 2, S, 1, x + o, y + j, S, 1); } if (tape) { box(ctx, x + 12, y - 3, 13, 5, "rgba(225,232,240,.85)"); box(ctx, x + 12, y - 3, 13, 1, "#fff"); } }
  const paintStill = () => { if (!raf) paint(0); };

  let on = false, raf = 0, last = 0;
  const frame = (now) => {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt;
    for (const j of jobs.slice()) { j.t += dt * 1000; const u = Math.min(1, j.t / j.ms); j.fn(u); if (u >= 1) { jobs.splice(jobs.indexOf(j), 1); j.done(); } }
    paint(dt); raf = on && !reduce ? requestAnimationFrame(frame) : 0;
  };
  const start = () => { if (!raf && on && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; if (on) start(); }, { rootMargin: "60px" }).observe(cv);
  paint(0);
  btn.addEventListener("click", play); cv.addEventListener("click", play);
})();

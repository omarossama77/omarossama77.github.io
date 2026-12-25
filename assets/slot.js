// "Gamble my hiring": a slot machine that always ends on three of a kind.
// Every spin picks a SCRIPT (see below): the reels lose first, then something puts them right.
(function () {
  const cv = document.querySelector(".slot-cv"), btn = document.getElementById("slot-go"), msg = document.getElementById("slot-msg");
  if (!cv || !btn) return;
  const W = 240, H = 206, TOP = 10, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches, say = (s) => (typeof tr === "function" ? tr(s) : s);
  cv.width = W * 2; cv.height = H * 2;
  const ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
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
    pretzel: (g) => { const pts = []; for (let t = -4; t <= 4; t += .02) pts.push([17.5 + (3.3 - .4 * t * t) * Math.sin(t) * 5.1, 21 - (2.5 - .3 * t * t) * Math.cos(t) * 5.1]); const D = (x, y) => pts.reduce((m, p) => Math.min(m, Math.hypot(p[0] - x, p[1] - y)), 99); const m = []; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) m[y * S + x] = D(x, y); const at = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 99 : m[y * S + x]);
      shape(g, (x, y) => at(x, y) <= 2.7, (x, y) => (at(x, y) < 1.1 ? (at(x, y - 1) < at(x, y + 1) ? "#c9742a" : "#e79a45") : at(x - 1, y - 1) > at(x + 1, y + 1) ? "#b8621f" : "#8a430f"), "#4a2208"); for (let i = 12; i < pts.length; i += 27) box(g, Math.round(pts[i][0]), Math.round(pts[i][1]), 1, 1, "#fff8e6"); },
    fox: (g) => { tile(g, "#3a2c6e", "#1b1440"); for (const [x, y, w, h] of [[2, 15, 6, 20], [8, 20, 5, 15], [25, 17, 5, 18], [30, 12, 5, 23]]) { box(g, x, y, w, h, "#120d2b"); box(g, x + 2, y + 3, 1, 1, "#ffe08a"); }
      const tri = (x0, y0, x1, y1, x2, y2) => (x, y) => { const s = (a, b, c, d) => (x - c) * (b - d) - (a - c) * (y - d), p = s(x0, y0, x1, y1), q = s(x1, y1, x2, y2), r = s(x2, y2, x0, y0); return !((p < 0 || q < 0 || r < 0) && (p > 0 || q > 0 || r > 0)); };
      box(g, 7, 30, 22, 5, "#17171d"); for (let i = 0; i < 5; i++) box(g, 15 + (i >> 1), 30 + i, 6 - (i >> 1) * 2, 1, "#f4f1ea"); box(g, 17, 30, 2, 5, "#0a0a0d"); box(g, 8, 30, 1, 5, "#3c3c48"); box(g, 27, 30, 1, 5, "#3c3c48");
      for (const f of [1, -1]) { const c = 17.5, e = tri(c - f * 13, 1, c - f * 13, 15, c - f * 2, 11), i = tri(c - f * 11.5, 5, c - f * 11.5, 13, c - f * 5, 11); shape(g, e, (x, y) => (y < 6 ? "#1c1420" : i(x, y) ? "#5a2a1c" : "#f08a2c"), "#2a1208"); }
      shape(g, (x, y) => ((x - 17.5) / 13.6) ** 2 + ((y - 17) / 9) ** 2 <= 1 || (y > 17 && y < 30 && Math.abs(x - 17.5) < (30.5 - y) * .95), (x, y) => { const d = Math.abs(x - 17.5); return y > 17 && d > 2.5 + (24 - y) * .5 && d < 14 ? (y > 24 ? "#e6dfd2" : "#fffaf0") : y > 23 ? "#fffaf0" : x > 24 ? "#d06a1a" : y < 12 && x < 18 ? "#ffab52" : "#f08a2c"; }, "#2a1208");
      for (const x of [9, 22]) { box(g, x, 15, 5, 1, "#2a1208"); box(g, x + 1, 16, 4, 2, "#fff"); box(g, x + 2, 16, 2, 2, "#1c1420"); } box(g, 16, 26, 4, 2, "#1c1420"); box(g, 16, 26, 1, 1, "#6a6275"); },
    groom: (g) => { tile(g, "#ffb27a", "#8b4a8f"); face(g, 0); },
    bouncer: (g) => { tile(g, "#ff2d92", "#3a1060"); if (window.drawBouncer) { const [c, d] = layer(60, 60); window.drawBouncer(d, 0, 0, "", 0); g.drawImage(c, 6, 0, 36, 30, 0, 5, 36, 30); g.clearRect(0, 35, 36, 1); tile(g, null); } },
    alpinist: (g) => { tile(g, "#3a4bb0", "#1f2a72"); for (const [x, y] of [[4, 5], [31, 4], [2, 14], [33, 12]]) box(g, x, y, 1, 1, "#fff"); climber(g, 0); tile(g, null); },
    cigar: (g) => { // along the diagonal: a = length, b = thickness
      const A = (x, y) => ((x - 17.5) - (y - 20)) * .707, B = (x, y) => ((x - 17.5) + (y - 20)) * .707;
      shape(g, (x, y) => { const a = A(x, y), b = Math.abs(B(x, y)); return a > -17 && a < 13 && b <= (a < -13 ? 2.2 + (a + 17) * .45 : 4.3); }, (x, y) => { const a = A(x, y), b = B(x, y); if (a > 9.5) return b < -1 ? "#f2f2f5" : b < 2 ? "#c3c5ce" : "#8d909e"; if (a > 7.6) return b < 1 ? "#ffd45e" : "#ff5a2b"; if (a > -7 && a < -1) return a < -6 || a > -2 ? "#ffd45e" : b < -1.5 ? "#ff6b6b" : b < 2 ? "#d8202f" : "#8e0e22"; const v = (Math.round(a * 1.3 + b * .8) + 60) % 5 === 0; return b < -2.4 ? "#c98a52" : b < 1 ? (v ? "#8a5228" : "#a0632f") : b < 3 ? (v ? "#6b3c1a" : "#7f4a20") : "#5a3014"; }, "#2b1508");
      for (const [x, y, w] of [[29, 7, 2], [30, 5, 2], [29, 3, 2], [27, 1, 3], [32, 8, 1], [33, 4, 2], [32, 2, 1]]) box(g, x, y, w, 2, w > 2 ? "#d9dde8" : "#b3b9c9"); },
  };
  // portrait tile: gradient with a gold frame and cut corners (c1 = null only redraws the frame)
  function tile(g, c1, c2) { if (c1) { const q = g.createLinearGradient(0, 0, 0, S); for (let i = 0; i <= 6; i++) { q.addColorStop(i / 7, blend(c1, c2, i / 6)); q.addColorStop(Math.min(1, (i + 1) / 7 - .001), blend(c1, c2, i / 6)); } g.fillStyle = q; g.fillRect(0, 0, S, S); }
    box(g, 0, 0, S, 1, "#ffe27a"); box(g, 0, 0, 1, S, "#ffe27a"); box(g, 0, S - 1, S, 1, "#a8741a"); box(g, S - 1, 0, 1, S, "#a8741a"); for (const [x, y] of [[0, 0], [S - 1, 0], [0, S - 1], [S - 1, S - 1]]) g.clearRect(x, y, 1, 1); }
  function blend(a, b, k) { return "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join(""); }
  // the alpinist, face only: mode 0 calm, 1 pulling on the cigar, 2 blowing out
  function climber(g, mode) {
    const F = ["#fffaf0", "#f0e6cf", "#d8c9a6", "#b3a07a"], bump = (x, y) => Math.sin(x * 1.9 + y * 2.3) * .7;
    shape(g, (x, y) => y >= 31 && Math.abs(x - 17.5) <= 13 + (y - 31), (x, y) => (Math.abs(x - 17.5) < 1 ? "#ffd45e" : x < 17 ? "#e0522c" : "#b83c1c"), "#3a1208");
    shape(g, (x, y) => ((x - 17.5) / (13 + bump(x, y))) ** 2 + ((y - 31.5) / 3) ** 2 <= 1, (x, y) => F[(x + y * 2) % 7 === 0 ? 2 : y > 32 ? 2 : x > 24 ? 1 : 0], "#5e4b2a");
    shape(g, (x, y) => ((x - 17.5) / 12.8) ** 2 + ((y - 13.5) / 12.5) ** 2 <= 1 && y <= 13, (x, y) => { const d = Math.abs(x - 17.5), seam = Math.abs(d - Math.sqrt(Math.max(0, y)) * 2) < .6 || d < .6; return seam ? "#3f2c1e" : x < 12 ? "#94775a" : x < 24 ? "#7a5f46" : "#5d4733"; }, "#22150c");
    for (const f of [1, -1]) shape(g, (x, y) => ((x - 17.5 + f * 11.8) / (3.8 + bump(x, y) * .7)) ** 2 + ((y - 20) / 9) ** 2 <= 1, (x, y) => F[(x * 3 + y * 2) % 8 === 0 ? 2 : f > 0 ? (x < 6 ? 0 : 1) : (x > 30 ? 3 : 1)], "#5e4b2a");
    shape(g, (x, y) => ((x - 17.5) / 9.3) ** 2 + ((y - 20.5) / 10) ** 2 <= 1 && y >= 13, (x, y) => (y > 24 && (x + y) % 2 ? "#a86c44" : x < 13 ? "#e2a474" : x < 23 ? "#cf8f5e" : "#a86c44"), "#3a1c0c");
    for (let x = 9; x < 27; x++) box(g, x, 13, 1, 2 + (x * 5) % 3, "#17131a");
    for (const x of [11, 24]) { ball(g, x, 9, 4.7, 4.7, ["#ffe9a0", "#e6ac34", "#c98a22", "#7d4e0b"], "#22150c"); ball(g, x, 9, 3.1, 3.1, ["#d8fff0", "#5fc9a0", "#2f8f72", "#1b5c4c"], null); box(g, x - 2, 7, 2, 1, "#f4fffb"); } box(g, 16, 8, 4, 2, "#c98a22"); box(g, 4, 9, 2, 2, "#c98a22"); box(g, 29, 9, 3, 2, "#7d4e0b");
    const K = "#17131a"; box(g, 11, 17, 5, 1, K); box(g, 19, 17, 5, 1, K); box(g, 15, 18, 1, 1, K); box(g, 19, 18, 1, 1, K);
    if (mode === 1) { box(g, 11, 20, 4, 1, K); box(g, 20, 20, 4, 1, K); } else { box(g, 11, 19, 4, 2, "#fff6ea"); box(g, 20, 19, 4, 2, "#fff6ea"); box(g, 12, 19, 2, 2, "#2f8f72"); box(g, 21, 19, 2, 2, "#2f8f72"); box(g, 11, 19, 4, 1, "#5a321a"); box(g, 20, 19, 4, 1, "#5a321a"); }
    box(g, 17, 18, 1, 5, "#efb98c"); box(g, 18, 20, 1, 3, "#a86c44"); box(g, 16, 23, 4, 1, "#8a5230"); box(g, 23, 22, 1, 3, "#a86c44");
    if (mode === 2) { box(g, 15, 25, 4, 4, "#3a1010"); box(g, 16, 25, 2, 1, "#7a2a24"); return; }
    box(g, 14, 26, 8, 1, "#5a2a18"); box(g, 21, 25, 1, 1, "#5a2a18"); if (mode === 1) { box(g, 10, 23, 2, 2, "#a86c44"); }
    for (let i = 0; i < 13; i++) { const x = 15 - i, y = 25 + (i >> 2); box(g, x, y - 1, 1, 5, "#2b1508"); box(g, x, y, 1, 1, i > 10 ? "#f2f2f5" : i > 8 ? "#ffb52e" : i > 2 && i < 5 ? "#ffe27a" : "#b9763e"); box(g, x, y + 1, 1, 1, i > 10 ? "#c3c5ce" : i > 8 ? (mode ? "#ffef9c" : "#ff5a2b") : i > 2 && i < 5 ? "#ffd45e" : "#8f552a"); box(g, x, y + 2, 1, 1, i > 10 ? "#8d909e" : i > 8 ? "#ff5a2b" : i > 2 && i < 5 ? "#b97a16" : "#6b3c1a"); }
  }
  // the groom from Hold It: mode 0 holding it in, 1 nearly, 2 the sneeze
  function face(g, mode) { const red = mode === 1, P = red ? ["#ff9d9a", "#f0646e", "#d8485a", "#a83048"] : ["#ffb3ac", "#e88488", "#d06a78", "#a04a64"], w = red ? 15.5 : 14.5;
    shape(g, (x, y) => y >= 5 && y <= 34 && Math.abs(x - 17.5) <= w - Math.max(0, 9 - y) * .9 - Math.max(0, y - 31) * .8, (x, y) => (x < 7 ? P[0] : x < 25 ? P[1] : x < 30 ? P[2] : P[3]), "#3b1230");
    shape(g, (x, y) => y >= 4 && y <= 13 - Math.abs(Math.sin(x * .42)) * 2.6 && Math.abs(x - 17.5) <= w - Math.max(0, 9 - y) * .9, (x, y) => (y < 7 ? "#8a4a78" : "#5f2c58"), "#3b1230"); box(g, 15, 1, 1, 3, "#5f2c58"); box(g, 19, 1, 1, 3, "#5f2c58"); box(g, 16, 3, 3, 1, "#5f2c58");
    const K = "#2a0d22"; for (let i = 0; i < 6; i++) { box(g, 8 + i, 15 + (i >> 1), 1, 2, K); box(g, 27 - i, 15 + (i >> 1), 1, 2, K); }
    if (mode === 2) { for (let i = 0; i < 4; i++) { box(g, 9 + i, 19 + i, 1, 1, K); box(g, 9 + i, 25 - i, 1, 1, K); box(g, 26 - i, 19 + i, 1, 1, K); box(g, 26 - i, 25 - i, 1, 1, K); } ball(g, 17.5, 28, 5, 4.6, ["#5a1530", "#5a1530", "#7a2040", "#c9485a"], K); }
    else { box(g, 8, 21, 6, 1, K); box(g, 9, 22, 4, 1, K); box(g, 22, 21, 6, 1, K); box(g, 23, 22, 4, 1, K); box(g, 17, 23, 2, 1, K); box(g, 16, 24, 1, 1, K); box(g, 19, 24, 1, 1, K); if (red) { box(g, 16, 28, 4, 2, K); } else { box(g, 15, 28, 6, 1, K); box(g, 14, 29, 1, 1, K); box(g, 21, 29, 1, 1, K); } }
    box(g, 5, 25, 4, 2, "#ff6f7d"); box(g, 27, 25, 4, 2, "#ff6f7d"); box(g, 6, 16, 1, 1, "#dff6ff"); box(g, 5, 17, 2, 2, "#aee4ff"); }

  const make = (k) => { const [c, g] = layer(S, S); draw[k](g); sym[k] = c; };
  Object.keys(draw).forEach(make);
  const ALP = [0, 1, 2].map((m) => { const [c, g] = layer(S, S); climber(g, m); return c; });
  const FACES = [0, 1, 2].map((m) => { const [c, g] = layer(S, S); face(g, m); return c; });
  // on the strip every good symbol comes right after a bad one, so one nudge is enough
  const STRIP = ["no", "seven", "lemon", "alpinist", "letter", "cherry", "no", "fox", "lemon", "gem", "letter", "bouncer", "no", "pretzel", "lemon", "clawd", "letter", "groom", "no", "bell", "lemon", "cigar"], N = STRIP.length, GOOD = STRIP.map((s, i) => i).filter((i) => i % 2);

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
  const pos = [3, 7, 11].map((v) => v + N * 2); // starts on the alpinist, the fox and the bouncer
  let T = 0, lever = 0, shake = 0, dark = 0, led = "idle", win = 0, busy = false, spins = 0, order = [], card = null, guy = null, eyes = 0, key = null, lastT = 0, prop = null, hole = null, fly = null, fog = 0;
  const speed = [0, 0, 0], bits = [], jobs = [];
  const LED = { idle: "PULL THE LEVER", spin: "GOOD LUCK!", hmm: "HMM...", list: "NOT ON THE LIST", hold: "HOLD IT...", smoke: "SMOKE BREAK", achoo: "ACHOO!", win: "HIRED!  HIRED!" };
  const tween = (ms, fn, ease) => new Promise((done) => jobs.push({ t: 0, ms, fn: (u) => fn(ease ? ease(u) : u), done }));
  const wait = (ms) => tween(ms, () => {}), io = (u) => (u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);
  const spinReel = (i, idx, ms, turns) => { const a = pos[i], b = a + turns + ((idx - a - turns) % N + N) % N, last = [a]; return tween(ms, (u) => { const e = u < .86 ? 1.012 * (1 - (1 - u / .86) ** 2.6) : 1 + .012 * Math.cos((u - .86) / .14 * Math.PI / 2) * (1 - (u - .86) / .14); pos[i] = a + (b - a) * Math.min(1.02, e); speed[i] = pos[i] - last[0]; last[0] = pos[i]; if (u >= 1) { pos[i] = b % N + N * 2; speed[i] = 0; } }); };
  const nudge = (i, by, ms, ease) => { const a = pos[i]; return tween(ms, (u) => { pos[i] = a + by * u; if (u >= 1) pos[i] = Math.round(a + by); }, ease || ((u) => 1 - (1 - u) ** 3 * Math.cos(u * 7))); };
  const jolt = (n) => tween(260, (u) => { shake = n * (1 - u); });
  const walk = (x, ms) => { const a = guy.x; guy.flip = x < a; return tween(ms, (u) => { guy.x = a + (x - a) * u; guy.step = u >= 1 ? null : (T * 9 | 0) % 2; }); };
  const hop = (x, y, h, ms) => { const a = guy.x, b = guy.y; guy.air = true; return tween(ms, (u) => { guy.x = a + (x - a) * u; guy.y = b + (y - b) * u - Math.sin(u * Math.PI) * h; if (u >= 1) guy.air = false; }); };
  const enter = async () => { guy = { x: W + 2, y: FLOOR - 24 }; await walk(202, 500); await hop(156, LEDGE - 24, 26, 420); };
  const leave = async () => { await walk(158, 380); await hop(203, FLOOR - 24, 14, 460); await walk(W + 4, 420); guy = null; };
  const look = async () => { guy.flip = true; await wait(300); guy.flip = false; await wait(300); guy.shut = true; await wait(110); guy.shut = false; };
  const spin = (t, bad) => Promise.all([spinReel(0, bad && bad[0] != null ? bad[0] : t, 1300, 14), spinReel(1, bad && bad[1] != null ? bad[1] : t, 1900, 24), spinReel(2, bad ? bad[2] : t, 2700, 36)]);

  // ---- what can "happen" on a spin. t = the symbol that has to win ----
  const SCRIPTS = {
    push: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); await enter(); await walk(136, 420); await look(); guy.up = true; await wait(160); await Promise.all([hop(136, LEDGE - 24, 16, 420), wait(150).then(() => Promise.all([nudge(2, 1, 420), jolt(2)]))]); guy.up = false; return leave; },
    slip: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(900); await nudge(2, .25, 500, io); await wait(420); await nudge(2, .2, 350, io); await wait(350); const p = pos[2]; await nudge(2, Math.round(p + .5) - p, 520, io); },
    dark: async (t) => { await spin(t, [(t + 1) % N, null, (t + 5) % N]); led = "hmm"; await wait(750); await tween(120, (u) => { dark = (u * 6 | 0) % 2 ? .4 : 1; }); dark = 1; await wait(350); eyes = 1; await wait(600); eyes = 0; shake = 1; pos[0] = pos[1] = pos[2] = t + N * 2; await wait(350); shake = 0; await tween(260, (u) => { dark = (u * 7 | 0) % 2 ? .75 : .25; }); dark = 0; },
    kick: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); guy = { x: 92, y: -36, air: true }; const a = guy.y; await tween(360, (u) => { guy.y = a + (-4 - a) * u * u; }); guy.air = false; await Promise.all([jolt(3), nudge(2, .3, 260)]); await wait(260); guy.up = true; await hop(92, -4, 3, 300); guy.up = false; const p = pos[2]; await Promise.all([jolt(5), nudge(2, Math.round(p + .5) - p, 520)]); return async () => { const y = guy.y; guy.air = guy.up = true; await tween(380, (u) => { guy.y = y - 34 * u * u; }); guy = null; }; },
    card: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); guy = { x: W + 2, y: FLOOR - 24 }; card = { s: STRIP[t], held: true }; await walk(202, 550); await hop(156, LEDGE - 24, 26, 420); await walk(136, 480); await look(); await hop(136, LEDGE - 24, 9, 260); card = { s: STRIP[t], y: 0 }; await jolt(2); return leave; },
    fair: async (t) => { await spin(t); },
    fox: async (t) => { // steals the bad symbol and runs
      await spin(t, [null, null, t - 1]); led = "hmm"; await wait(600); prop = { k: "fox", x: W + 4, y: LEDGE - 30, step: 0 };
      const go = (x, ms) => { const a = prop.x; return tween(ms, (u) => { prop.x = a + (x - a) * u; prop.step = u >= 1 ? 0 : (T * 11 | 0) % 2; }); };
      await go(196, 380); await wait(260); await go(176, 420); await wait(300); await go(150, 480); prop.look = true; await wait(420); prop.look = false; await wait(200);
      hole = Math.round(pos[2]); prop.loot = STRIP[(hole % N + N) % N]; prop.flip = true; await wait(260); await Promise.all([go(W + 30, 620), wait(330).then(() => nudge(2, 1, 480))]); hole = null; prop = null; },
    bounce: async (t) => { // not on the list
      await spin(t, [null, null, t - 1]); led = "list"; await wait(600); prop = { k: "bouncer", x: W + 30, pose: "" };
      await tween(900, (u) => { prop.x = W + 30 + (191 - W - 30) * io(u); }); await wait(450); prop.nod = 1; await wait(180); prop.nod = 0; await wait(300); prop.pose = "wind"; await wait(330); prop.pose = "slap"; hole = Math.round(pos[2]);
      fly = { s: STRIP[(hole % N + N) % N], x: 154, y: CY, vx: -190, vy: -150, r: 0 }; await Promise.all([jolt(4), wait(170).then(() => nudge(2, 1, 460))]); hole = null; prop.pose = ""; return async () => { await wait(500); await tween(700, (u) => { prop.x = 191 + (W + 30 - 191) * u * u; }); prop = null; }; },
    smoke: async (t) => { // blows smoke over the last reel, and it clears on the right symbol
      await spin(t, [null, null, t - 1]); led = "hmm"; await wait(500); prop = { k: "alpinist", x: W + 4, f: 0 };
      await tween(560, (u) => { prop.x = W + 4 + (193 - W - 4) * io(u); }); await wait(500); led = "smoke"; prop.f = 1; await wait(700); prop.f = 2; await tween(1000, (u) => { fog = u; }); pos[2] = t + N * 2; await wait(250); prop.f = 0; await tween(900, (u) => { fog = 1 + u; }); fog = 0;
      return async () => { await wait(450); await tween(560, (u) => { prop.x = 193 + (W + 6 - 193) * u * u; }); prop = null; }; },
    sneeze: async (t) => { // could not hold it
      await spin(t, [null, null, t - 1]); led = "hmm"; await wait(500); prop = { k: "groom", x: W + 4, f: 0 };
      await tween(520, (u) => { prop.x = W + 4 + (194 - W - 4) * io(u); }); await wait(600); prop.f = 1; led = "hold"; await tween(1000, (u) => { prop.wob = u * 1.6; prop.x = 194 + 6 * u; }); prop.wob = 0; prop.f = 2; prop.x = 188; led = "achoo";
      for (let i = 0; i < 34; i++) bits.push({ x: 196, y: CY + 12 + Math.random() * 6, vx: -120 - Math.random() * 190, vy: -60 + Math.random() * 90, c: i % 3 ? "#bfeaff" : "#ffffff", d: Math.random() * .12, a: 1.6 });
      await Promise.all([jolt(5), nudge(2, 1, 620)]); prop.f = 0; return async () => { await wait(450); await tween(520, (u) => { prop.x = 188 + (W + 6 - 188) * u * u; }); prop = null; }; },
  };
  const LINES = {
    push: "The orange one doesn't work here. It still counts, so you have to hire me.", slip: "The last reel slipped a little. It still counts, so you have to hire me.", dark: "Sorry about the power cut. Anyway, three of a kind. You have to hire me.",
    kick: "It just needed a little kick. You have to hire me.", card: "Looks like a real one to me. You have to hire me.", fair: "Won fair and square. When do I start?",
    fox: "A fox just stole the last symbol. No idea who that was. You have to hire me.", bounce: "It wasn't on the list, says the bouncer. You have to hire me.", smoke: "He only took a quick smoke break. It still counts, so you have to hire me.", sneeze: "Somebody couldn't hold it in. Bless you. And you have to hire me.",
  };
  const show = () => { if (!key) return; msg.textContent = say(LINES[key]) + (spins >= 5 && spins % 5 === 0 ? " " + say("You've lost {n} times now. Just write to me.").replace("{n}", spins) : ""); btn.textContent = say("Try to beat me again"); };
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(() => { if (!busy) show(); paintStill(); })));

  async function play() {
    if (busy) return; busy = true; btn.setAttribute("aria-disabled", "true"); msg.textContent = "\u2026"; win = 0; led = "spin"; card = null; start();
    if (!order.length) order = spins ? Object.keys(SCRIPTS).filter((k) => k !== key).sort(() => Math.random() - .5) : ["push", ...["fox", "bounce", "smoke", "sneeze"].sort(() => Math.random() - .5), ...["slip", "dark", "kick", "card", "fair"].sort(() => Math.random() - .5)];
    const k = order.shift(), t = spins ? GOOD.filter((g) => g !== lastT)[Math.random() * (GOOD.length - 1) | 0] : 1; lastT = t;
    let after = null;
    if (reduce) { pos[0] = pos[1] = pos[2] = t + N * 2; } else {
      tween(620, (u) => { lever = u < .4 ? io(u / .4) : 1 - io((u - .4) / .6); }); await wait(230);
      after = await SCRIPTS[k](t);
    }
    key = k; spins++; led = "win"; win = T + .001;
    document.getElementById("slot-hire").hidden = false; show();
    if (!reduce) for (let i = 0; i < 46; i++) bits.push(i < 24 ? { x: 84 + Math.random() * 52, y: 172, vx: (Math.random() - .5) * 95, vy: -30 - Math.random() * 90, coin: true, d: i * .035, a: 0 } : { x: 30 + Math.random() * 160, y: 18, vx: (Math.random() - .5) * 70, vy: -20 - Math.random() * 40, c: ["#ff453a", "#ffd60a", "#30d158", "#0a84ff", "#ff9f0a"][i % 5], d: Math.random() * .4, a: 0 });
    if (after) await after(); else if (!reduce) await wait(500);
    busy = false; btn.removeAttribute("aria-disabled"); if (reduce) paintStill();
  }

  // ---- the title: a sign with a light bulb in every pixel of the letters ----
  const sc = document.querySelector(".slot-sign"), SW = 280, SH = 122;
  let signText = "", signTick = -1, signBase = null, bulbs = [], frameBulbs = [];
  if (sc) { sc.width = SW * 2; sc.height = SH * 2; }
  const buildSign = (words) => {
    const [c2, g] = layer(SW, SH), cells = []; signBase = c2; signText = words; bulbs = []; frameBulbs = [];
    // panel with a gold frame and round corners
    const slab = (m, r, paint) => { for (let y = m; y < SH - m; y++) { const d = Math.min(y - m, SH - m - 1 - y), cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d) ** 2)) : 0; box(g, m + cut, y, SW - 2 * (m + cut), 1, paint((y - m) / (SH - 2 * m))); } };
    slab(0, 14, (v) => (v < .02 ? "#fff2b8" : v < .5 ? "#e6ac34" : v < .95 ? "#b97a16" : "#7d4e0b")); slab(1, 13, (v) => (v < .5 ? "#a3182f" : "#7a1029")); slab(10, 8, (v) => (v > .97 ? "#7d4e0b" : "#ffd45e")); slab(11, 7, (v) => (v < .06 ? "#12040a" : v < .5 ? "#2c0a18" : "#220712"));
    for (let i = 0; i < 90; i++) box(g, 14 + (i * 67) % (SW - 28), 14 + (i * 41) % (SH - 28), 1, 1, "#3d1022");
    // letters: each line is scaled to fill the sign
    const lines = words.split("|"), ks = lines.map((l) => Math.min(6, Math.floor((SW - 34) / (l.length * 6 - 1)))), full = ks.reduce((a, k) => a + k * 7, 0) + 9 * (lines.length - 1); let y0 = Math.round((SH - full) / 2), n = 0;
    lines.forEach((l, li) => { const k = ks[li]; let x0 = Math.round((SW - (l.length * 6 - 1) * k) / 2); for (const ch of l) { const f = FONT[ch] || FONT[" "]; for (let i = 0; i < 5; i++) { const b = parseInt(f.substr(i * 2, 2), 16); for (let j = 0; j < 7; j++) if (b >> j & 1) cells.push([x0 + i * k, y0 + j * k, k, n, i, j]); } if (ch !== " ") n++; x0 += 6 * k; } y0 += k * 7 + 9; });
    for (let o = 4; o > 0; o--) cells.forEach(([x, y, k]) => box(g, x + o - 1, y + o - 1, k + 2, k + 2, o > 2 ? "#0c0206" : "#7d4e0b"));
    cells.forEach(([x, y, k]) => box(g, x - 1, y - 1, k + 2, k + 2, "#ffd45e"));
    cells.forEach(([x, y, k, , , j]) => box(g, x, y, k, k, ["#ff6b66", "#f4505a", "#e63c4c", "#d42c42", "#bf2039", "#a81932", "#92132b"][j]));
    cells.forEach(([x, y, k, ch, i, j]) => bulbs.push([x + (k >> 1) - 1, y + (k >> 1) - 1, k > 4 ? 3 : 2, ch, i, j]));
    bulbs.letters = n;
    // bulbs in the red border
    const X = [], stepX = (SW - 32) / 26, stepY = (SH - 32) / 9; for (let i = 0; i <= 26; i++) X.push([16 + i * stepX, 5]); X.push([SW - 8, 9]); for (let i = 0; i <= 9; i++) X.push([SW - 6, 16 + i * stepY]); X.push([SW - 8, SH - 10]); for (let i = 26; i >= 0; i--) X.push([16 + i * stepX, SH - 6]); X.push([8, SH - 10]); for (let i = 9; i >= 0; i--) X.push([5, 16 + i * stepY]); X.push([8, 9]);
    frameBulbs = X.map(([x, y]) => [Math.round(x), Math.round(y)]);
  };
  const paintSign = () => {
    if (!sc) return; const words = say("GAMBLE|MY HIRING"), tick = Math.floor(T * 16); if (words === signText && tick === signTick && !reduce) return; if (words !== signText) buildSign(words); signTick = tick;
    const g = sc.getContext("2d"), party = win && T - win < 3.5, c = T % 9, L = bulbs.letters; g.imageSmoothingEnabled = false; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, SW, SH); g.drawImage(signBase, 0, 0);
    bulbs.forEach(([x, y, r, ch, i, j]) => {
      // one round: letters switch on one after the other, glow, a light sweeps across, two blinks
      let on = reduce ? 1 : party ? (tick >> 2) % 2 : c < 1.8 ? (ch < c / 1.8 * L + .5 ? 1 : 0) : c < 7.6 ? 1 : (c * 3 | 0) % 2;
      const hot = on && !reduce && !party && c > 2.4 && c < 6.6 && Math.abs(x - ((c - 2.4) % 2.1) / 2.1 * (SW + 60) + 30 - j) < 9; if (on && ch === 3 && !party && !reduce && c > 4 && c < 4.7 && tick % 3 === 0) on = 0; // a loose contact
      if (on) { g.fillStyle = hot ? "rgba(255,240,180,.75)" : "rgba(255,190,90,.38)"; g.fillRect(x - 1, y, r + 2, r); g.fillRect(x, y - 1, r, r + 2); }
      box(g, x, y, r, r, on ? (hot ? "#ffffff" : "#ffe27a") : "#5c0f1e"); box(g, x, y, r - 1, r - 1, on ? "#fffbe2" : "#7f1c2f");
    });
    frameBulbs.forEach(([x, y], i) => { const on = reduce || (party ? (i + (tick >> 2)) % 2 : (i - (tick >> 1) % 3 + 300) % 3 !== 0); if (on) { g.fillStyle = "rgba(255,190,90,.4)"; g.fillRect(x - 3, y - 1, 6, 3); g.fillRect(x - 1, y - 3, 3, 6); } box(g, x - 2, y - 1, 4, 2, on ? "#ffd45e" : "#5a2410"); box(g, x - 1, y - 2, 2, 4, on ? "#ffd45e" : "#5a2410"); box(g, x - 1, y - 1, 2, 2, on ? "#ffffff" : "#8a4a20"); });
  };

  // ---- drawing ----
  function paint(dt) {
    paintSign();
    ctx.setTransform(2, 0, 0, 2, 0, TOP * 2); ctx.clearRect(0, -TOP, W, H);
    const sx = shake ? Math.round((Math.random() - .5) * shake * 2) : 0, sy = shake ? Math.round((Math.random() - .5) * shake) : 0; ctx.translate(sx, sy);
    // reels
    WX.forEach((x, i) => {
      box(ctx, x, WY, WW, WH, "#f6efe0"); ctx.save(); ctx.beginPath(); ctx.rect(x, WY, WW, WH); ctx.clip();
      const p = pos[i], v = Math.min(3, Math.abs(speed[i]) * 8), bob = win && !speed[i] ? Math.round(Math.abs(Math.sin((T - win) * 6 - i * .5)) * -3 * Math.max(0, 1 - (T - win) / 3)) : 0;
      for (let k = Math.floor(p) - 1; k <= Math.floor(p) + 2; k++) { if (i === 2 && k === hole) continue; const y = CY - S / 2 + (p - k) * PITCH + bob, im = sym[STRIP[((k % N) + N) % N]]; if (v > .6) { ctx.globalAlpha = .4; for (const o of [-v * 2, 0, v * 2]) ctx.drawImage(im, x + 2, Math.round(y + o)); ctx.globalAlpha = 1; } else ctx.drawImage(im, x + 2, Math.round(y)); }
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
    if (prop) cast(prop);
    if (fly) { fly.vy += 420 * dt; fly.x += fly.vx * dt; fly.y += fly.vy * dt; fly.r -= dt * 9; ctx.save(); ctx.translate(fly.x, fly.y); ctx.rotate(fly.r); ctx.drawImage(sym[fly.s], -S / 2, -S / 2); ctx.restore(); if (fly.y > H + 30) fly = null; }
    if (fog) puffs();
    if (guy) { clawd(ctx, guy.x, guy.y, 3, card && card.held ? Object.assign({}, guy, { up: true }) : guy); if (card && card.held) paper(guy.x, guy.y - 39, card.s, false); }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; if ((b.d -= dt) > 0) continue; b.a += dt; b.vy += (b.coin ? 320 : 90) * dt; if (!b.coin) b.vx *= 1 - dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.coin && b.y > FLOOR - 4 && b.vy > 0) { b.y = FLOOR - 4; b.vy *= -.35; b.vx *= .6; } if (b.a > (b.coin ? 2.2 : 3) || b.y > H) { bits.splice(i, 1); continue; }
      const x = Math.round(b.x), y = Math.round(b.y); if (b.coin) { const q = Math.abs(Math.cos(b.a * 9 + b.vx)) > .5 || b.a > 1.5 ? 5 : 3; box(ctx, x, y - 1, q, 5, "#b97a16"); box(ctx, x, y - 1, q - 1, 4, "#ffd45e"); box(ctx, x + 1, y, 1, 2, "#fff6d0"); } else box(ctx, x, y, 2, Math.sin(b.a * 9 + b.vx) > 0 ? 3 : 1, b.c); }
  }
  const FOX = ["....k......k..................", "....ko....ok..................", "...koo....ook.................", "...koooooooook................", "...oooooooooooo...............", "..oooooooooooood..............", "..ookwooookwoood..............", ".wwookkoooookkood.............", "wwwwwoooooooowwd..............", "kwwwwwwoooowwwwd..............", ".wwwwwwwwwwwwww...............", "...wwwwwwwwwww...........ww...", ".....kkwwwkk............wwww..", "....kkkwkwkkk..........owwwo..", "...kkkkwkwkkkk.........ooooo..", "..kkgkkwkwkkgkk.......oooood..", "..kkgkkkwkkkgkk......ooooodd..", "..kk.kkkkkkk.kk.....ooooodd...", "..kk.kkkkkkk.kk..ooooooodd....", "..oo.kkkkkkk.oooooooooodd.....", ".....kkkkkkkk..ooooooddd......", ".....kkkk.kkk................."], FC = { o: "#f08a2c", d: "#c8641a", k: "#17171d", w: "#fffaf0", g: "#4a4a58" };
  // smoke for the alpinist: fog 0..1 rolls in from his mouth, 1..2 rises and thins out
  function puffs() {
    for (let i = 0; i < 26; i++) {
      const tx = 137 + (i % 4) * 11 + (i >> 2) % 2 * 4, ty = 84 + (i >> 2) * 8.5, u = Math.max(0, Math.min(1, fog * 1.7 - (i * 7 % 26) * .027)), v = Math.max(0, fog - 1), e = 1 - (1 - u) ** 2;
      if (!u) continue; const x = 208 + (tx - 208) * e + Math.sin(T * 2 + i) * 1.5, y = CY + 9 + (ty - CY - 9) * e - v * (20 + i % 5 * 9), r = Math.round((3 + 8.5 * e) * (1 - v * v));
      for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); box(ctx, Math.round(x) - w, Math.round(y) + j, w * 2, 1, j < -r * .3 ? "#f4f6fa" : j < r * .45 ? "#dfe3ec" : "#bcc3d2"); }
    }
  }
  // a small body under a big head: coat with arms, trousers, boots
  function body(x, coat, legs, boot) {
    const y = CY + 15, end = FLOOR - 1; box(ctx, x + 9, y + 30, 10, end - y - 30, legs[0]); box(ctx, x + 21, y + 30, 10, end - y - 30, legs[1]); box(ctx, x + 7, end - 5, 12, 6, boot); box(ctx, x + 20, end - 5, 12, 6, boot); box(ctx, x + 7, end, 25, 1, "#0c0d14");
    for (let j = 0; j < 32; j++) { const c = j < 3 ? 3 - j : 0; box(ctx, x + 7, y + j, 26, 1, coat[1]); box(ctx, x + 22, y + j, 11, 1, coat[2]); if (j < 28) { box(ctx, x + 1 + c, y + j, 6 - c, 1, coat[1]); box(ctx, x + 1 + c, y + j, 1, 1, coat[0]); box(ctx, x + 7, y + j, 1, 1, coat[3]); box(ctx, x + 33, y + j, 6 - c, 1, coat[2]); box(ctx, x + 32, y + j, 1, 1, coat[3]); } }
    box(ctx, x + 1, y + 27, 6, 5, "#cf8f5e"); box(ctx, x + 33, y + 27, 6, 5, "#a86c44");
  }
  // the guests: borrowed from the other parts of the page and from the games
  function cast(p) {
    const x = Math.round(p.x), y = Math.round(p.y || 0);
    if (p.k === "fox") { const f = p.flip !== !!p.look, up = p.loot ? 1 : 0; if (p.loot) ctx.drawImage(sym[p.loot], x - 4, y - 33); FOX.forEach((r, j) => { for (let i = 0; i < 30; i++) { const c = FC[r[i]]; if (c) box(ctx, x + (f ? 29 - i : i), y + j + p.step, 1, 1, c); } }); for (const [a, s] of [[5, 0], [10, 1]]) { const h = (p.step + s) % 2 ? 5 : 8, lx = f ? 26 - a : a; box(ctx, x + lx, y + 22 + p.step, 3, h - p.step, "#17171d"); box(ctx, x + lx - (f ? 0 : 1), y + 21 + h, 4, 1, "#3c3c48"); } if (up) { box(ctx, x + (f ? 12 : 2), y, 2, 16, "#17171d"); box(ctx, x + (f ? 26 : 16), y, 2, 16, "#17171d"); } }
    else if (p.k === "bouncer" && window.drawBouncer) { const Y = LEDGE - 52; for (let i = 0; i < 48; i++) { box(ctx, x + i, LEDGE, 1, 3, i < 4 ? "#fff2b8" : i < 34 ? "#e6ac34" : "#b97a16"); box(ctx, x + i, LEDGE + 3, 1, FLOOR - LEDGE - 3, i < 3 ? "#e0384a" : i < 34 ? "#a3182f" : "#650a22"); } for (let i = 4; i < 44; i += 10) { box(ctx, x + i, LEDGE + 10, 6, 30, "#7a1029"); box(ctx, x + i, LEDGE + 10, 6, 1, "#ffd45e"); } window.drawBouncer(ctx, x, Y, p.pose, p.nod || 0); }
    else if (p.k === "alpinist") { body(x, ["#f0703f", "#e0522c", "#b83c1c", "#7e2610"], ["#3a3a4a", "#22222c"], "#b9763e"); box(ctx, x + 19, CY + 15, 2, 30, "#ffd45e"); for (let i = 0; i < 24; i++) box(ctx, x + 8 + i, CY + 22 + Math.round(i * .7), 1, 3, i % 3 ? "#ffd45e" : "#b97a16"); box(ctx, x + 7, CY + 44, 26, 3, "#4a8fd8"); box(ctx, x + 18, CY + 44, 4, 3, "#e8ecf4"); ctx.drawImage(ALP[p.f], x + 2, CY - 18); if (p.f < 2) for (let i = 0; i < 7; i++) { const u = (T * .7 + i / 7) % 1; ctx.globalAlpha = (1 - u) * .7; box(ctx, x + 4 + Math.sin(T * 2 + u * 6) * 3 * u, CY + 5 - u * 30, 1 + u * 3, 1 + u * 3, "#dfe3ec"); ctx.globalAlpha = 1; } }
    else if (p.k === "groom") { const w = p.wob ? Math.round(Math.sin(T * 60) * p.wob) : 0; body(x + w, ["#6a57a0", "#4a3a78", "#382a60", "#251a44"], ["#382a60", "#251a44"], "#17131a"); for (let i = 0; i < 12; i++) box(ctx, x + 14 + (i >> 1) + w, CY + 16 + i, 14 - (i >> 1) * 2, 1, "#f4f1ea"); box(ctx, x + 18 + w, CY + 18, 6, 3, "#ff6f91"); ctx.drawImage(FACES[p.f], x + 2 + w, CY - 18); }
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
  new IntersectionObserver((es) => { on = es[es.length - 1].isIntersecting; if (on) start(); }, { rootMargin: "60px" }).observe(cv.closest(".slot") || cv);
  paint(0);
  btn.addEventListener("click", play); cv.addEventListener("click", play);
})();

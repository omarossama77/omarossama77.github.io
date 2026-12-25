// "Gamble my hiring": a slot machine that always ends on three of a kind.
// Every spin picks a SCRIPT (see below): the reels lose first, then something puts them right.
(function () {
  const cv = document.querySelector(".slot-cv"), btn = document.getElementById("slot-go"), msg = document.getElementById("slot-msg"); // msg is only for screen readers
  if (!cv || !btn) return;
  const W = 240, H = 206, TOP = 10, reduce = matchMedia("(prefers-reduced-motion:reduce)").matches, say = (s) => (typeof tr === "function" ? tr(s) : s);
  cv.width = W * 2; cv.height = H * 2;
  let ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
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
    bean: (g) => { tile(g, "#ffb27a", "#8b4a8f"); const [c, d] = layer(44, 64); bean(d, 0); g.drawImage(c, -4, 1); tile(g, null); },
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
  // the best man from Hold It, 44 x 64: one egg-shaped body, no neck, no legs. Mode 0 calm, 1 holding it in, 2 about to burst, 3 the sneeze
  function bean(g, mode) {
    const P = mode === 2 ? ["#ffa29c", "#f56a70", "#de4a58", "#b03248"] : ["#ffc0ae", "#f09a90", "#d97c80", "#aa586c"], C = ["#b9bed6", "#959bbb", "#777d9f", "#565b7d"], K = "#2a1022", INK = "#2b1230";
    const hw = (y) => (y < 4 || y > 62 ? -1 : y < 15 ? 15.5 * Math.pow(1 - ((15 - y) / 11.5) ** 2, .42) : y < 45 ? 15.5 + (y - 15) / 30 * 4.5 : 20 * Math.sqrt(Math.max(0, 1 - ((y - 45) / 17.6) ** 2)));
    const put = (inside, paint) => { for (let y = 0; y < 64; y++) for (let x = 0; x < 44; x++) if (inside(x, y)) box(g, x, y, 1, 1, paint(x, y)); };
    const e = (x, y) => (x - 21.5) / Math.max(1, hw(y)), waist = (x) => 34 + Math.round(2.4 * (1 - ((x - 21.5) / 20) ** 2));
    const arm = (x0, y0, x1, y1) => { for (const [w, col] of [[4, INK], [3, C[1]]]) for (let i = 0; i <= 20; i++) { const x = x0 + (x1 - x0) * i / 20, y = y0 + (y1 - y0) * i / 20; for (let j = -w; j <= w; j++) { const q = Math.round(Math.sqrt(w * w - j * j)); box(g, Math.round(x) - q, Math.round(y) + j, q * 2, 1, col); } } for (const [w, col] of [[4, INK], [3, P[1]]]) for (let j = -w; j <= w; j++) { const q = Math.round(Math.sqrt(w * w - j * j)); box(g, Math.round(x1) - q, Math.round(y1) + j, q * 2, 1, col); } };
    arm(39, 40, 39, 50);
    put((x, y) => Math.abs(x - 21.5) <= hw(y) + 1, () => INK);
    put((x, y) => Math.abs(x - 21.5) <= hw(y), (x, y) => { const k = e(x, y); if (y >= waist(x)) return y > 57 ? C[3] : k < -.62 ? C[0] : k < .3 ? C[1] : k < .72 ? C[2] : C[3]; return k < -.6 ? P[0] : k < .4 ? P[1] : k < .78 ? P[2] : P[3]; });
    // shirt, lapels, pink tie, flower, buttons
    for (let j = 0; j < 15; j++) { const w = Math.round(8 - j * .56), y = 35 + j; box(g, 18 - w, y, w * 2, 1, j < 2 ? "#f7dfe6" : "#ffeef2"); box(g, 18 - w - 2, y, 2, 1, "#7a6a72"); box(g, 18 + w, y, 2, 1, "#5e5060"); } box(g, 16, 36, 4, 3, "#ff9db4"); box(g, 17, 39, 3, 9, "#f0708f"); box(g, 17, 39, 1, 9, "#ffb3c5"); for (const y of [52, 56]) box(g, 17, y, 2, 2, "#3b3350");
    for (const [x, y] of [[29, 39], [31, 41], [30, 43], [28, 43], [27, 41]]) box(g, x, y, 2, 2, "#ff8fb0"); box(g, 29, 41, 2, 2, "#ffd45e");
    // hair cap with lumps and the little sprout
    put((x, y) => y <= 11 + Math.abs(Math.sin((x + 1) * .5)) * 3.4 && Math.abs(x - 21.5) <= hw(y), (x, y) => (y < 7 && x < 24 ? "#7d4766" : y < 11 ? "#5a2c4c" : (x + 1) % 6 === 0 ? "#2f1330" : "#4a2342")); box(g, 19, 0, 1, 4, INK); box(g, 18, 0, 1, 2, INK); box(g, 23, 0, 1, 4, INK); box(g, 24, 0, 1, 2, INK); box(g, 20, 3, 3, 1, INK);
    // face, turned a little towards the machine
    if (mode === 0) { for (const x of [11, 21]) { box(g, x, 18, 7, 7, INK); box(g, x + 1, 17, 5, 9, INK); box(g, x + 1, 19, 5, 5, "#fffaf0"); box(g, x + 2, 18, 3, 7, "#fffaf0"); box(g, x + 1, 20, 3, 4, "#4a2216"); box(g, x + 1, 20, 1, 1, "#fff"); box(g, x, 14, 6, 1, K); } box(g, 15, 30, 7, 1, K); box(g, 14, 29, 1, 1, K); box(g, 22, 29, 1, 1, K); }
    else { for (let i = 0; i < 6; i++) { box(g, 10 + i, 15 + (i >> 1), 1, 2, K); box(g, 27 - i, 15 + (i >> 1), 1, 2, K); }
      if (mode === 3) { for (let i = 0; i < 4; i++) { box(g, 11 + i, 19 + i, 2, 1, K); box(g, 11 + i, 25 - i, 2, 1, K); box(g, 25 - i, 19 + i, 2, 1, K); box(g, 25 - i, 25 - i, 2, 1, K); } for (let j = -4; j <= 4; j++) { const q = Math.round(Math.sqrt(20 - j * j)); box(g, 16 - q, 30 + j, q * 2, 1, K); if (Math.abs(j) < 4) box(g, 17 - q, 30 + j, q * 2 - 2, 1, j > 1 ? "#d8485a" : "#6a1a34"); } }
      else { for (const x of [10, 21]) { box(g, x, 20, 1, 1, K); box(g, x + 1, 21, 5, 1, K); box(g, x + 6, 20, 1, 1, K); } box(g, 15, 30, 6, 1, K); box(g, 14, 31, 1, 1, K); box(g, 21, 31, 1, 1, K); } }
    box(g, 17, 25, 2, 1, K); box(g, 16, 26, 1, 1, K); box(g, 19, 26, 1, 1, K); box(g, 8, 26, 4, 2, "#ff7d86"); box(g, 25, 26, 4, 2, "#ff7d86"); if (mode) { box(g, 31, 17, 1, 1, "#e6fbff"); box(g, 30, 18, 3, 3, "#aee4ff"); }
    if (mode === 1 || mode === 2) arm(4, 40, 13, 29); else if (mode === 3) arm(5, 40, 1, 33); else arm(4, 40, 3, 49);
  }
  const make = (k) => { const [c, g] = layer(S, S); draw[k](g); sym[k] = c; };
  Object.keys(draw).forEach(make);
  const ALP = [0, 1, 2].map((m) => { const [c, g] = layer(S, S); climber(g, m); return c; });
  const BEAN = [0, 1, 2, 3].map((m) => { const [c, g] = layer(52, 64); g.translate(4, 0); bean(g, m); return c; });
  // on the strip every good symbol comes right after a bad one, so one nudge is enough
  const STRIP = ["no", "seven", "lemon", "alpinist", "letter", "cherry", "no", "fox", "lemon", "gem", "letter", "bouncer", "no", "pretzel", "lemon", "clawd", "letter", "bean", "no", "bell", "lemon", "cigar"], N = STRIP.length, GOOD = STRIP.map((s, i) => i).filter((i) => i % 2);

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
  let T = 0, lever = 0, shake = 0, dark = 0, led = "idle", win = 0, busy = false, spins = 0, order = [], card = null, guy = null, eyes = 0, key = null, lastT = 0, prop = null, hole = null, fly = null, fog = 0, shelf = 0, bang = 0;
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

  // the guests walk on their own feet: ph is the step phase, one stride per "stride" pixels
  const go = (x, ms, stride, ease) => { const a = prop.x, p = prop.ph || 0; prop.mv = 1; prop.flip = x > a; return tween(ms, (u) => { prop.x = a + (x - a) * u; prop.ph = p + Math.abs(x - a) * u / stride * Math.PI; if (u >= 1) prop.mv = 0; }, ease); };
  const leap = async (x, y, h, ms) => { const a = prop.x, b = prop.y; prop.flip = x > a; await tween(110, (u) => { prop.duck = 4 * u; }); prop.duck = 0; prop.air = 1; await tween(ms, (u) => { prop.x = a + (x - a) * u; prop.y = b + (y - b) * u - Math.sin(u * Math.PI) * h; }); prop.air = 0; await tween(120, (u) => { prop.duck = 4 * (1 - u); }); };
  const squash = (from, to, ms) => tween(ms, (u) => { prop.sq = from + (to - from) * io(u); });
  const boing = async (x, h, ms) => { const a = prop.x, b = prop.y; await squash(0, .24, 90); prop.air = 1; await tween(ms, (u) => { prop.x = a + (x - a) * u; prop.y = b - Math.sin(u * Math.PI) * h; prop.sq = -.2 * Math.abs(Math.cos(u * Math.PI)); }); prop.y = b; prop.air = 0; await squash(.26, 0, 110); };

  // ---- what can "happen" on a spin. t = the symbol that has to win ----
  const SCRIPTS = {
    push: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); await enter(); await walk(136, 420); await look(); guy.up = true; await wait(160); await Promise.all([hop(136, LEDGE - 24, 16, 420), wait(150).then(() => Promise.all([nudge(2, 1, 420), jolt(2)]))]); guy.up = false; return leave; },
    slip: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(900); await nudge(2, .25, 500, io); await wait(420); await nudge(2, .2, 350, io); await wait(350); const p = pos[2]; await nudge(2, Math.round(p + .5) - p, 520, io); },
    dark: async (t) => { await spin(t, [(t + 1) % N, null, (t + 5) % N]); led = "hmm"; await wait(750); await tween(120, (u) => { dark = (u * 6 | 0) % 2 ? .4 : 1; }); dark = 1; await wait(350); eyes = 1; await wait(600); eyes = 0; shake = 1; pos[0] = pos[1] = pos[2] = t + N * 2; await wait(350); shake = 0; await tween(260, (u) => { dark = (u * 7 | 0) % 2 ? .75 : .25; }); dark = 0; },
    kick: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); guy = { x: 92, y: -36, air: true }; const a = guy.y; await tween(360, (u) => { guy.y = a + (-4 - a) * u * u; }); guy.air = false; await Promise.all([jolt(3), nudge(2, .3, 260)]); await wait(260); guy.up = true; await hop(92, -4, 3, 300); guy.up = false; const p = pos[2]; await Promise.all([jolt(5), nudge(2, Math.round(p + .5) - p, 520)]); return async () => { const y = guy.y; guy.air = guy.up = true; await tween(380, (u) => { guy.y = y - 34 * u * u; }); guy = null; }; },
    card: async (t) => { await spin(t, [null, null, t - 1]); led = "hmm"; await wait(650); guy = { x: W + 2, y: FLOOR - 24 }; card = { s: STRIP[t], held: true }; await walk(202, 550); await hop(156, LEDGE - 24, 26, 420); await walk(136, 480); await look(); await hop(136, LEDGE - 24, 9, 260); card = { s: STRIP[t], y: 0 }; await jolt(2); return leave; },
    fair: async (t) => { await spin(t); },
    fox: async (t) => { // sneaks up, steals the bad symbol and runs
      const G = FLOOR - 30, L = LEDGE - 30; await spin(t, [null, null, t - 1]); led = "hmm"; await wait(500); prop = { k: "fox", x: W + 4, y: G };
      await go(207, 420, 9); await wait(200); await leap(166, L, 24, 400); prop.sneak = 1; await wait(200); await go(156, 420, 6); await wait(180); await go(146, 420, 6); prop.look = 1; await wait(380); prop.look = 0; await wait(180);
      hole = Math.round(pos[2]); prop.loot = STRIP[(hole % N + N) % N]; prop.lift = 0; await tween(120, (u) => { prop.duck = 3 * u; }); await tween(260, (u) => { prop.lift = u; prop.duck = 3 * (1 - u); }, io); prop.sneak = 0; await wait(120);
      const slip = wait(140).then(() => nudge(2, 1, 480)); await go(170, 230, 9); await leap(208, G, 16, 360); await go(W + 34, 330, 9); await slip; hole = null; prop = null; },
    bounce: async (t) => { // not on the list
      await spin(t, [null, null, t - 1]); led = "list"; await wait(350); await tween(420, (u) => { shelf = u; }, io); prop = { k: "bouncer", x: W + 10, arm: 1.57, lean: 0 };
      const steps = async (x, ms) => { const w = go(x, ms, 13); for (let i = 1; i <= 3; i++) wait(ms * i / 4).then(() => tween(90, (u) => { shake = 1.2 * (1 - u); })); await w; };
      await steps(186, 1250); await wait(300); prop.nod = 1; await wait(170); prop.nod = 0; await wait(260);
      // wind up slowly, hold, then one fast swing with a short freeze on the hit
      await tween(460, (u) => { prop.arm = 1.57 + 3.35 * u; prop.lean = 4 * u; }, io); await tween(260, (u) => { prop.arm = 4.92 + Math.sin(u * 40) * .05; }); prop.smear = prop.arm;
      await tween(110, (u) => { prop.arm = 4.92 - 1.72 * u; prop.lean = 4 - 9 * u; }, (u) => u * u); hole = Math.round(pos[2]); fly = { s: STRIP[(hole % N + N) % N], x: 152, y: CY, vx: 0, vy: 0, r: .15, wait: 1 }; bang = 1; await wait(90); fly.wait = 0; fly.vx = -230; fly.vy = -170;
      await Promise.all([jolt(5), tween(170, (u) => { prop.arm = 3.2 - .75 * u; bang = 1 - u; prop.smear = 3.2 + .8 * (1 - u); }), wait(180).then(() => nudge(2, 1, 460))]); bang = 0; prop.smear = null; hole = null; await tween(420, (u) => { prop.arm = 2.45 - .88 * u; prop.lean = -5 * (1 - u); }, io);
      return async () => { await wait(350); await steps(W + 12, 1150); prop = null; await tween(380, (u) => { shelf = 1 - u; }, io); }; },
    smoke: async (t) => { // walks in, takes a puff and blows it over the last reel
      await spin(t, [null, null, t - 1]); led = "hmm"; await wait(400); prop = { k: "alpinist", x: W + 6, f: 0, up: 0 };
      await go(194, 1250, 15); await wait(350); led = "smoke"; await tween(320, (u) => { prop.up = u; }, io); prop.f = 1; await wait(800); prop.f = 0; await tween(260, (u) => { prop.up = 1 - u; prop.lean = 3 * u; }, io); await wait(160); prop.f = 2; await tween(240, (u) => { prop.lean = 3 - 8 * u; }, io);
      await tween(950, (u) => { fog = u; }); pos[2] = t + N * 2; await wait(220); prop.f = 0; await Promise.all([tween(900, (u) => { fog = 1 + u; }), tween(400, (u) => { prop.lean = -5 * (1 - u); }, io)]); fog = 0;
      return async () => { await wait(350); await go(W + 8, 1100, 15); prop = null; }; },
    sneeze: async (t) => { // the bean could not hold it
      await spin(t, [null, null, t - 1]); led = "hmm"; await wait(400); prop = { k: "bean", x: W + 4, y: FLOOR, f: 0, sq: 0 };
      await boing(222, 16, 300); await boing(208, 18, 300); await boing(195, 14, 280); await wait(420); prop.f = 1; led = "hold"; await wait(450); await tween(500, (u) => { prop.wob = u; }); prop.f = 2; await tween(900, (u) => { prop.wob = 1 + u * 1.4; prop.sq = .3 * u; }); prop.wob = 0;
      prop.air = 1; await tween(230, (u) => { prop.y = FLOOR - 48 * u; prop.sq = .3 - .5 * u; }, (u) => 1 - (1 - u) ** 2); prop.f = 3; led = "achoo"; const mx = prop.x + 12;
      for (let i = 0; i < 40; i++) bits.push({ x: mx, y: FLOOR - 84 + Math.random() * 6, vx: -130 - Math.random() * 200, vy: -45 + Math.random() * 90, c: i % 3 ? "#bfeaff" : "#ffffff", d: Math.random() * .12, a: 1.6 });
      const x0 = prop.x; await Promise.all([jolt(5), nudge(2, 1, 620), tween(420, (u) => { prop.x = x0 + 12 * u; prop.y = FLOOR - 48 * (1 - u * u); prop.sq = -.12 * (1 - u); })]); prop.air = 0; prop.y = FLOOR; await squash(.32, -.08, 130); await squash(-.08, 0, 110); prop.f = 0;
      return async () => { await wait(350); prop.flip = 1; await boing(222, 16, 280); await boing(W + 8, 18, 300); prop = null; }; },
  };
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setTimeout(() => paintStill())));

  async function play() {
    if (busy) return; busy = true; btn.setAttribute("aria-disabled", "true"); msg.textContent = ""; win = 0; party.stop(); led = "spin"; card = null; start();
    if (!order.length) order = spins ? Object.keys(SCRIPTS).filter((k) => k !== key).sort(() => Math.random() - .5) : ["push", ...["fox", "bounce", "smoke", "sneeze"].sort(() => Math.random() - .5), ...["slip", "dark", "kick", "card", "fair"].sort(() => Math.random() - .5)];
    const k = order.shift(), t = spins ? GOOD.filter((g) => g !== lastT)[Math.random() * (GOOD.length - 1) | 0] : 1; lastT = t;
    let after = null;
    if (reduce) { pos[0] = pos[1] = pos[2] = t + N * 2; } else {
      tween(620, (u) => { lever = u < .4 ? io(u / .4) : 1 - io((u - .4) / .6); }); await wait(230);
      after = await SCRIPTS[k](t);
    }
    key = k; spins++; led = "win"; win = T + .001;
    msg.textContent = say("Three of a kind. You have to hire me.");
    if (!reduce) party.go();
    if (!reduce) for (let i = 0; i < 100; i++) bits.push(i < 60 ? { x: 84 + Math.random() * 52, y: 172, vx: (Math.random() - .5) * 95, vy: -30 - Math.random() * 90, coin: true, d: i * .035, a: 0 } : { x: 30 + Math.random() * 160, y: 18, vx: (Math.random() - .5) * 70, vy: -20 - Math.random() * 40, c: ["#ff453a", "#ffd60a", "#30d158", "#0a84ff", "#ff9f0a"][i % 5], d: Math.random() * .4, a: 0 });
    if (after) await after(); else if (!reduce) await wait(500);
    busy = false; btn.removeAttribute("aria-disabled"); if (reduce) paintStill();
  }

  // ---- the title: a sign with a light bulb in every pixel of the letters ----
  const sc = document.querySelector(".slot-sign"), SW = 280, SH = 122;
  let signText = "", signTick = -1, signBase = null, bulbs = [], frameBulbs = [];
  if (sc) { sc.width = SW * 2; sc.height = SH * 2; }
  const wide = (l) => [...l].reduce((a, ch) => a + (ch === " " ? 4 : 6), -1);
  const buildSign = (words) => {
    const [c2, g] = layer(SW, SH), cells = []; signBase = c2; signText = words; bulbs = []; frameBulbs = [];
    // panel with a gold frame and round corners
    const slab = (m, r, paint) => { for (let y = m; y < SH - m; y++) { const d = Math.min(y - m, SH - m - 1 - y), cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d) ** 2)) : 0; box(g, m + cut, y, SW - 2 * (m + cut), 1, paint((y - m) / (SH - 2 * m))); } };
    slab(0, 14, (v) => (v < .02 ? "#fff2b8" : v < .5 ? "#e6ac34" : v < .95 ? "#b97a16" : "#7d4e0b")); slab(1, 13, (v) => (v < .5 ? "#a3182f" : "#7a1029")); slab(10, 8, (v) => (v > .97 ? "#7d4e0b" : "#ffd45e")); slab(11, 7, (v) => (v < .06 ? "#12040a" : "#2c0a18"));
    for (let y = 40; y < SH - 13; y++) for (let x = 13; x < SW - 13; x++) if ((y - 40) / 60 * 16 > [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)]) box(g, x, y, 1, 1, "#220712");
    for (let i = 0; i < 90; i++) box(g, 14 + (i * 67) % (SW - 28), 14 + (i * 41) % (SH - 28), 1, 1, "#3d1022");
    // letters: each line is scaled to fill the sign
    const lines = words.split("|"), cols = lines.map((l) => wide(l)), ks = cols.map((c) => Math.min(6, Math.floor((SW - 34) / c))), full = ks.reduce((a, k) => a + k * 7, 0) + 9 * (lines.length - 1); let y0 = Math.round((SH - full) / 2), n = 0;
    lines.forEach((l, li) => { const k = ks[li]; let x0 = Math.round((SW - cols[li] * k) / 2); for (const ch of l) { const f = FONT[ch] || FONT[" "]; for (let i = 0; i < 5; i++) { const b = parseInt(f.substr(i * 2, 2), 16); for (let j = 0; j < 7; j++) if (b >> j & 1) cells.push([x0 + i * k, y0 + j * k, k, n, i, j]); } if (ch !== " ") n++; x0 += (ch === " " ? 4 : 6) * k; } y0 += k * 7 + 9; });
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

  // ---- the button: a big red arcade key in a gold frame, pressed down as long as the reels run ----
  const bc = btn.querySelector("canvas"), BW = 196, BH = 46, CAP = 6; let held = false, over = false, btnState = "", dip = 0;
  if (bc) { bc.width = BW * 2; bc.height = BH * 2; }
  const slabOn = (g, x, y, w, h, r, paint) => { for (let j = 0; j < h; j++) { const d = Math.min(j, h - 1 - j), cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - .5) ** 2)) : 0; box(g, x + cut, y + j, w - 2 * cut, 1, paint(j / (h - 1), j)); } };
  const paintBtn = () => {
    if (!bc) return; const down = busy ? CAP - 1 : held ? CAP - 2 : 0; dip = reduce ? down : dip + Math.sign(down - dip) * Math.min(2, Math.abs(down - dip)); // two pixels a frame
    const label = say("PULL THE LEVER"), tick = Math.floor(T * 12), sweep = busy || held || reduce ? -1 : (tick % 60) * 8 - 40, state = [label, dip, over, busy, sweep > BW + 20 ? -1 : sweep, tick >> 2 & 1].join(); if (state === btnState) return; btnState = state;
    const g = bc.getContext("2d"), lit = over && !busy, y = 5 + dip; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, BW, BH);
    slabOn(g, 0, 2, BW, BH - 2, 11, (v) => (v < .04 ? "#fff2b8" : v < .45 ? "#ffd45e" : v < .8 ? "#e6ac34" : v < .95 ? "#b97a16" : "#7d4e0b")); slabOn(g, 3, 4, BW - 6, BH - 7, 9, () => "#7d4e0b"); slabOn(g, 4, 5, BW - 8, BH - 9, 8, () => "#1a0509");
    // side of the key, then its top
    slabOn(g, 6, y + 5, BW - 12, BH - 12 - y + 1, 7, (v) => (v > .9 ? "#3d0614" : "#650a22"));
    slabOn(g, 6, y, BW - 12, 29, 7, (v) => (busy ? (v < .05 ? "#d8485a" : v < .5 ? "#a3182f" : v < .9 ? "#8a1129" : "#6b0c20") : v < .05 ? "#ffc2ba" : v < .13 ? "#ff8a80" : v < .5 ? (lit ? "#fa5560" : "#ea3f4d") : v < .9 ? (lit ? "#e63c4c" : "#cf2a40") : "#a3182f"));
    if (!busy) { box(g, 13, y + 3, 9, 1, "#fff"); box(g, 11, y + 4, 4, 1, "#fff"); }
    if (sweep > 0) for (let j = 1; j < 28; j++) for (const [o, w] of [[0, 9], [13, 3]]) { const l = Math.max(9, sweep + o - (j >> 1)), r = Math.min(BW - 9, sweep + o - (j >> 1) + w); if (r > l) box(g, l, y + j, r - l, 1, "rgba(255,255,255,.22)"); }
    let x = Math.round((BW - wide(label) * 2) / 2); const x0 = x, x1 = x + wide(label) * 2, ty = y + 8;
    for (const ch of label) { text(g, ch, x + 1, ty + 2, "#4a0716", 2); text(g, ch, x + 1, ty + 1, "#4a0716", 2); text(g, ch, x, ty, busy ? "#e8a07a" : "#fff3c9", 2); if (!busy) { g.save(); g.beginPath(); g.rect(x, ty + 8, 12, 6); g.clip(); text(g, ch, x, ty, "#ffd45e", 2); g.restore(); } x += ch === " " ? 8 : 12; }
    // small arrows, the same ones as beside the reels
    const push = !busy && !reduce && tick >> 2 & 1 ? 1 : 0; for (let i = 0; i < 4; i++) { box(g, x0 - 11 + i + push, ty + 3 + i, 1, 8 - i * 2, busy ? "#c9704e" : "#ffe27a"); box(g, x1 + 10 - i - push, ty + 3 + i, 1, 8 - i * 2, busy ? "#c9704e" : "#ffe27a"); }
  };
  const hold = (v) => { held = v; paintStill(); };
  btn.addEventListener("pointerdown", () => hold(true)); for (const e of ["pointerup", "pointercancel", "blur"]) btn.addEventListener(e, () => hold(false));
  btn.addEventListener("pointerenter", (e) => { over = e.pointerType === "mouse"; paintStill(); }); btn.addEventListener("pointerleave", () => { over = false; hold(false); });
  btn.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") hold(true); }); btn.addEventListener("keyup", () => hold(false));

  // ---- drawing ----
  function paint(dt) {
    paintSign(); paintBtn();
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
    if (!busy && !reduce && T % 5.2 > 1.4 && T % 5.2 < 2.6) { const gx = 20 + (T % 5.2 - 1.4) / 1.2 * 190; for (const x of WX) for (let y = 0; y < WH; y++) for (const [o, w] of [[0, 7], [10, 2]]) { const l = Math.max(x, Math.round(gx + o - y * .5)), r = Math.min(x + WW, Math.round(gx + o - y * .5) + w); if (r > l) box(ctx, l, WY + y, r - l, 1, "rgba(255,255,255,.32)"); } }
    if (card && !card.held) paper(136, WY + 7, card.s, true);
    ctx.drawImage(cab, 0, 0);
    // bulbs run around the sign, and all flash on a win
    BULBS.forEach(([x, y], i) => { const on = win && T - win < 3.5 ? (T * 7 | 0) % 2 === 0 : (i - (T * (busy ? 12 : 4) | 0) % 4 + 400) % 4 < 2; box(ctx, x - 1, y - 1, 3, 3, on ? "#ffe27a" : "#8a5a18"); if (on) box(ctx, x - 1, y - 1, 2, 2, "#fffbe2"); });
    // display and rule
    const s = say(LED[led]).toUpperCase(), w = s.length * 6 - 1; if (led !== "win" || (T * 5 | 0) % 3) text(ctx, s, 110 - (w >> 1), 65, led === "win" ? "#7dff8a" : "#ffb52e");
    const rule = say("THREE ALIKE = HIRED"); text(ctx, rule, 110 - ((rule.length * 6 - 1) >> 1), 156, "#ffd98a");
    // lever
    const tease = busy || reduce ? 0 : Math.max(0, Math.sin((T % 5.2) * 7)) * (T % 5.2 < .9 ? .13 : 0);
    const a = -1.15 + (lever + tease) * 2, lx = 199 + Math.cos(a) * 13, ly = 115 + Math.sin(a) * 44; for (let i = 0; i <= 44; i++) { const u = i / 44, x = Math.round(196 + (lx - 196) * u), y = Math.round(115 + (ly - 115) * u); box(ctx, x, y, 1, 1, "#ffffff"); box(ctx, x + 1, y, 2, 1, "#b7bfd0"); box(ctx, x + 3, y, 1, 1, "#69718a"); }
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= 52) { const l = -x - y; box(ctx, Math.round(lx) + 1 + x, Math.round(ly) + y, 1, 1, l > 6 ? "#ffb3ae" : l > 1 ? "#ff5a55" : l > -6 ? "#dc2436" : "#8e0e22"); }
    if (dark) { ctx.globalCompositeOperation = "source-atop"; box(ctx, -9, -TOP - 9, W + 18, H + 18, `rgba(0,0,0,${dark * .94})`); ctx.globalCompositeOperation = "source-over"; if (eyes) { const x = Math.round(150 + Math.sin(T * 5) * 5); box(ctx, x, LEDGE - 21, 4, 4, "#fff"); box(ctx, x + 12, LEDGE - 21, 4, 4, "#fff"); } }
    if (shelf) { const w = Math.round((W - 196) * shelf); [["#ffffff", 1], ["#dfe4ee", 1], ["#aab2c4", 3], ["#4b5268", 1]].reduce((y, [col, h]) => { box(ctx, 196, y, w, h, col); return y + h; }, LEDGE); for (let i = 0; i < w - 6; i++) box(ctx, 196 + i, LEDGE + 5 + Math.round(26 * (1 - i / (W - 203))), 2, 3, i % 2 ? "#69718a" : "#7d86a0"); }
    if (prop) cast(prop);
    if (fly) { if (!fly.wait) { fly.vy += 420 * dt; fly.x += fly.vx * dt; fly.y += fly.vy * dt; fly.r -= dt * 11; } ctx.save(); ctx.translate(fly.x, fly.y); ctx.rotate(fly.r); ctx.drawImage(sym[fly.s], -S / 2, -S / 2); ctx.restore(); if (fly.y > H + 30) fly = null; }
    if (bang) { ctx.globalAlpha = bang; for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + .3; for (let d = 9; d < (i % 2 ? 17 : 25); d += 2) box(ctx, Math.round(156 + Math.cos(q) * d) - 1, Math.round(CY + Math.sin(q) * d) - 1, 3, 3, d < 14 ? "#ffffff" : "#ffd45e"); } ctx.globalAlpha = 1; }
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
  // a thick round line, used for arms and legs; bend pushes the middle joint sideways
  function limb(x0, y0, x1, y1, r, col, bend) {
    const mx = (x0 + x1) / 2 + (bend || 0), my = (y0 + y1) / 2; ctx.fillStyle = col;
    for (let i = 0; i <= 24; i++) { const u = i / 12, a = u < 1 ? x0 + (mx - x0) * u : mx + (x1 - mx) * (u - 1), b = u < 1 ? y0 + (my - y0) * u : my + (y1 - my) * (u - 1); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r + .5 - j * j)); ctx.fillRect(Math.round(a) - w, Math.round(b) + j, w * 2, 1); } }
  }
  // where a foot is at step phase p: it swings forward (left) in the air and pushes back on the ground
  const foot = (p, len, high) => [-Math.sin(p) * len, Math.max(0, Math.cos(p)) * high];
  // the guests: borrowed from the other parts of the page and from the games
  function cast(p) {
    const x = Math.round(p.x), y = Math.round(p.y || 0), ph = p.ph || 0;
    ctx.save();
    if (p.k === "fox") {
      const flip = p.look ? !p.flip : p.flip; if (flip) { ctx.translate(x + 9, 0); ctx.scale(-1, 1); ctx.translate(-x - 9, 0); }
      const run = p.mv && !p.sneak, bob = p.mv ? Math.round(-Math.abs(Math.sin(ph)) * (run ? 3 : 1)) : Math.round(Math.sin(T * 3) * .5), Y = y + bob + Math.round(p.duck || 0) + (p.sneak ? 2 : 0), end = y + 29;
      // tail: a wave runs through it
      FOX.forEach((r, j) => { for (let i = 15; i < 30; i++) { const c = FC[r[i]]; if (c) box(ctx, x + i, Y + j + Math.round(Math.sin(T * (p.mv ? 13 : 4) - i * .35) * (i - 14) * .16), 1, 1, c); } });
      for (const [hx, o, c] of [[11, Math.PI, "#0e0e13"], [7, 0, "#24242d"]]) { const [dx, up] = p.air ? [o ? 6 : -6, 5] : p.mv ? foot(ph + o, run ? 7 : 4, run ? 5 : 4) : [0, 0]; limb(x + hx, Y + 20, x + hx + dx, end - 1 - up, 1, c, -2); box(ctx, x + hx + dx - 3, end - 1 - Math.round(up), 5, 2, "#4a4a58"); }
      FOX.forEach((r, j) => { for (let i = 0; i < 15; i++) { if (j > 16 && (i < 4 || i > 12)) continue; const c = FC[r[i]]; if (c) box(ctx, x + i, Y + j, 1, 1, c); } });
      if (p.loot) { const u = p.lift, X = x - 9, sy = CY - S / 2 + (Y - 31 - CY + S / 2) * u; ctx.save(); if (flip) { ctx.translate(X + S / 2, 0); ctx.scale(-1, 1); ctx.translate(-X - S / 2, 0); } ctx.drawImage(sym[p.loot], X, Math.round(sy)); ctx.restore(); limb(x + 4, Y + 14, x + 1, sy + 34, 1, "#24242d", -2); limb(x + 13, Y + 14, x + 17, sy + 34, 1, "#24242d", 2); box(ctx, x - 1, Math.round(sy) + 32, 4, 3, "#f08a2c"); box(ctx, x + 15, Math.round(sy) + 32, 4, 3, "#f08a2c"); }
      else { const w = p.mv ? Math.sin(ph) * (run ? 5 : 2) : 0; limb(x + 4, Y + 14, x + 1 + w, Y + (p.sneak ? 17 : 20), 1, "#24242d", 2); box(ctx, x - 1 + w, Y + (p.sneak ? 16 : 20), 3, 3, "#f08a2c"); limb(x + 13, Y + 14, x + 13 - w, Y + 20, 1, "#0e0e13", 2); box(ctx, x + 12 - w, Y + 20, 3, 3, "#c8641a"); }
    } else if (p.k === "bouncer" && window.drawBouncer) {
      if (p.flip) { ctx.translate(x + 24, 0); ctx.scale(-1, 1); ctx.translate(-x - 24, 0); }
      const Y = LEDGE - 52, [c, g] = bouncerSheet; g.clearRect(0, 0, 80, 60); window.drawBouncer(g, 10, 4, "none", p.nod || 0);
      const sway = p.mv ? Math.round(Math.sin(ph) * 2) : 0, bob = p.mv ? Math.round(Math.abs(Math.cos(ph)) * -2) : 0, X = x + sway + Math.round(p.lean || 0);
      for (const [sx, o] of [[10, 0], [34, Math.PI]]) { const [dx, up] = p.mv ? foot(ph + o, 5, 5) : [0, 0]; ctx.drawImage(c, sx, 46, 24, 10, Math.round(x + sx - 10 + dx), Math.round(Y + 42 - up), 24, 10); }
      for (let j = 0; j < 44; j += 4) ctx.drawImage(c, 0, j + 4, 80, 4, X - 10 - Math.round((p.lean || 0) * j / 44), Y + j + bob, 80, 4);
      // left arm: shoulder at 6,22, swung by its angle
      const ax = X + 6, ay = Y + 22 + bob, a = p.mv ? 1.57 + Math.sin(ph) * .28 : p.arm, L = 20 + 7 * Math.max(0, -Math.cos(a)), cx = Math.cos(a), sy = Math.sin(a);
      if (p.smear != null) { for (let q = 0; q < 14; q++) { const b = a + (p.smear - a) * q / 14; ctx.globalAlpha = .34 * (1 - q / 14); for (let d = 14; d < L + 10; d += 3) box(ctx, Math.round(ax + Math.cos(b) * d) - 2, Math.round(ay + Math.sin(b) * d) - 2, 5, 5, "#ffffff"); } ctx.globalAlpha = 1; }
      limb(ax, ay, ax + cx * L, ay + sy * L, 5, "#1c1c22"); limb(ax, ay, ax + cx * L, ay + sy * L, 4, "#2a2a32"); limb(ax + cx * L, ay + sy * L, ax + cx * (L + 1), ay + sy * (L + 1), 4, "#f4f1ea"); const hx = ax + cx * (L + 6), hy = ay + sy * (L + 6); limb(hx, hy, hx + cx, hy + sy, 4, "#cf9870"); limb(hx, hy, hx, hy - 1, 3, "#f2c9a2");
      if (p.arm > 1.9 && !p.mv) for (let i = -1; i <= 1; i++) limb(hx + cx * 3 - sy * i * 3, hy + sy * 3 + cx * i * 3, hx + cx * 8 - sy * i * 4, hy + sy * 8 + cx * i * 4, 1, "#f2c9a2");
    } else if (p.k === "alpinist") {
      if (p.flip) { ctx.translate(x + 20, 0); ctx.scale(-1, 1); ctx.translate(-x - 20, 0); }
      const bob = p.mv ? Math.round(-Math.abs(Math.sin(ph)) * 2.4) : Math.round(Math.sin(T * 2.2) * .6), y0 = CY + 15 + bob, end = FLOOR - 1, le = Math.round(p.lean || 0), sw = p.mv ? Math.sin(ph) * 9 : 0, up = p.up || 0;
      limb(x + 33 + le, y0 + 5, x + 34 - sw, y0 + 26, 3, "#8e2c12", 2); limb(x + 34 - sw, y0 + 28, x + 34 - sw, y0 + 29, 3, "#a86c44"); // far arm
      for (const [hx, o, c, b] of [[23, Math.PI, "#22222c", "#8a5528"], [17, 0, "#3a3a4a", "#b9763e"]]) { const [dx, f] = p.mv ? foot(ph + o, 9, 7) : [o ? 3 : -3, 0]; limb(x + hx, y0 + 30, x + hx + dx, end - 7 - f, 4, c, p.mv ? -2 - f * .6 : 0); const bx = Math.round(x + hx + dx - 7), by = Math.round(end - 6 - f); box(ctx, bx + 2, by, 9, 2, "#f0e6cf"); box(ctx, bx, by + 2, 11, 4, b); box(ctx, bx, by + 6, 11, 1, "#c9d0de"); }
      for (let j = 0; j < 32; j++) { const c = j < 3 ? 3 - j : 0, q = x + Math.round(le * (1 - j / 32)); box(ctx, q + 6 + c, y0 + j, 28 - c * 2, 1, "#e0522c"); box(ctx, q + 23, y0 + j, 11 - c, 1, "#b83c1c"); box(ctx, q + 6 + c, y0 + j, 2, 1, "#f0703f"); box(ctx, q + 19, y0 + j, 2, 1, "#ffd45e"); if (j > 6 && j < 27) box(ctx, q + 8 + Math.round((j - 7) * 1.25), y0 + j, 3, 2, j % 3 ? "#ffd45e" : "#b97a16"); }
      box(ctx, x + 7, y0 + 29, 26, 3, "#4a8fd8"); box(ctx, x + 18, y0 + 29, 4, 3, "#e8ecf4");
      ctx.drawImage(ALP[p.f], x + 2 + le, CY - 18 + bob);
      // near arm: swings while walking, and lifts to the cigar for a puff
      const hx = x + 6 + sw * (1 - up) + le * up, hy = y0 + 27 + (CY + 12 - y0 - 27) * up; limb(x + 7 + le, y0 + 6, hx, hy, 3, "#f0703f", -2 - 6 * up); limb(hx, hy, hx + 1, hy - 1, 3, "#c98a4a"); box(ctx, Math.round(hx) - 3, Math.round(hy) + (up > .5 ? 3 : -3), 7, 2, "#f0e6cf");
      if (p.f < 2) for (let i = 0; i < 9; i++) { const u = (T * .6 + i / 9) % 1; ctx.globalAlpha = (1 - u) * .75; box(ctx, Math.round(x + 4 + le + (p.mv ? 26 * u : Math.sin(T * 2 + u * 6) * 4 * u)), Math.round(CY + 6 + bob - u * 34), 1 + Math.round(u * 3), 1 + Math.round(u * 3), "#dfe3ec"); ctx.globalAlpha = 1; }
    } else if (p.k === "bean") {
      if (p.flip) { ctx.translate(x + 22, 0); ctx.scale(-1, 1); ctx.translate(-x - 22, 0); }
      const w = Math.round(52 * (1 + p.sq * .8)), h = Math.round(64 * (1 - p.sq)), o = p.wob ? Math.round(Math.sin(T * 58) * p.wob) : 0; ctx.drawImage(BEAN[p.f], x + 22 - (w >> 1) + o, y + 2 - h, w, h);
    }
    ctx.restore();
  }
  const bouncerSheet = layer(80, 60);
  // the "real" symbol, drawn on a note and taped on
  function paper(x, y, s, tape) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < 40; j++) { const o = tape ? Math.round((j - 20) * -.07) : 0; box(ctx, x + o, y + j, 36, 1, j === 39 ? "#c9b45a" : "#ffef9c"); ctx.drawImage(sym[s], 0, j - 2, S, 1, x + o, y + j, S, 1); } if (tape) { box(ctx, x + 12, y - 3, 13, 5, "rgba(225,232,240,.85)"); box(ctx, x + 12, y - 3, 13, 1, "#fff"); } }

  // ---- the party: covers the whole window for a few seconds, never catches a click ----
  const party = (() => {
    const COL = ["#ff453a", "#ffd60a", "#30d158", "#0a84ff", "#ff9f0a", "#ff6fb5", "#ffffff"], pick = (a) => a[Math.random() * a.length | 0], R = (a, b) => a + Math.random() * (b - a);
    let c = null, g, w, h, t = 0, end = 0, run = 0, was = 0, bitsP = [], todo = [], letters = [], guests = [], small = false, mid = 0, low = .6, cx = 0, panel = null;
    const at = (when, fn) => todo.push([when, fn]);
    // confetti cannon in a corner; dir 1 shoots right, -1 left
    const cannon = (dir, n) => { for (let i = 0; i < n; i++) { const a = R(.62, 1.42), v = R(.8, 1.9) * h; bitsP.push({ k: i % 9 === 0 ? "ribbon" : i % 7 === 0 ? "coin" : "paper", x: dir > 0 ? -4 : w + 4, y: h * .92, vx: Math.cos(a) * v * dir * (small ? .55 : 1.55), vy: -Math.sin(a) * v, drag: 1.5, g: h * .62, c: pick(COL), s: R(4, 11), o: R(0, 6), z: Math.random() < .3 ? 4 : 3 }); } };
    const rain = (n) => { for (let i = 0; i < n; i++) bitsP.push({ k: i % 11 === 0 ? "ribbon" : "paper", x: R(0, w), y: R(-h * .35, -4), vx: R(-12, 12), vy: R(30, 60), drag: .3, g: 22, c: pick(COL), s: R(4, 9), o: R(0, 6), z: Math.random() < .3 ? 4 : 3 }); };
    const rocket = (x, y) => { x *= w; y *= h; bitsP.push({ k: "rocket", x, y: h, x1: x, y1: y, a: 0, life: .5, c: pick(COL.slice(0, 6)) }); };
    const burst = (x, y, col) => { const n = small ? 34 : 56, big = h * R(.42, .6); for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = i % 3 === 2 ? .5 : 1; bitsP.push({ k: "spark", x, y, vx: Math.cos(a) * big * r, vy: Math.sin(a) * big * r, drag: 2.6, g: h * .13, c: i % 3 === 2 ? "#fff3c9" : col, a: 0, life: R(.9, 1.35) }); } };
    const hat = (x, y, col) => { for (let j = 0; j < 11; j++) box(g, x - (j >> 1), y - 11 + j, (j >> 1) * 2 + 1, 1, (j >> 1) % 2 ? "#ffffff" : col); box(g, x - 1, y - 13, 3, 3, "#ffd60a"); };
    // each guest: width, height, and how to draw it dancing with its feet at 0,0
    const DANCE = {
      clawd: (b, col) => { const up = Math.abs(Math.sin(b * Math.PI)) * 9; clawd(g, -18, -24 - up, 3, { up: Math.floor(b) % 2 === 0, step: Math.floor(b * 2) % 2, air: up > 3 }); hat(0, -23 - up, col); },
      bean: (b, col) => { const q = Math.abs(Math.sin(b * Math.PI)), up = q * 15, sq = .16 * (1 - q) - .05, W2 = Math.round(52 * (1 + sq)), H2 = Math.round(64 * (1 - sq)); g.drawImage(BEAN[0], -(W2 >> 1), Math.round(2 - H2 - up), W2, H2); hat(0, Math.round(3 - H2 - up), col); },
      fox: (b, col) => { g.scale(2, 2); cast({ k: "fox", x: -9, y: -30, mv: 1, ph: b * Math.PI, flip: Math.floor(b / 2) % 2 === 0 }); hat(0, -26 - Math.round(Math.abs(Math.sin(b * Math.PI)) * 3), col); },
      alpinist: (b, col) => { g.translate(-20, -FLOOR); cast({ k: "alpinist", x: 0, f: 0, mv: 1, ph: b * Math.PI, flip: Math.floor(b / 4) % 2 === 1 }); hat(20, CY - 13 - Math.round(Math.abs(Math.sin(b * Math.PI)) * 2.4), col); },
      bouncer: (b, col) => { const n = Math.floor(b * 2) % 2; g.translate(-24, -LEDGE - 2); cast({ k: "bouncer", x: Math.round(Math.sin(b * Math.PI / 2) * 3), arm: 4.3 + Math.sin(b * Math.PI) * .45, nod: n }); hat(24 + Math.round(Math.sin(b * Math.PI / 2) * 3), LEDGE - 50 + n, col); },
    };
    const build = () => {
      const pw = innerWidth, ph = innerHeight; small = pw < 700; const P = small ? 1.4 : 2; w = Math.round(pw / P); h = Math.round(ph / P); c.width = w; c.height = h; g.imageSmoothingEnabled = false;
      // giant letters, a bulb in every pixel like the sign
      const word = say("HIRED!"), cols = wide(word); let k = Math.max(2, Math.min(small ? 7 : 9, Math.floor(w * (small ? .9 : .62) / cols))); // the letters go right under the machine. No room there: they take over the sign, so the winning reels stay visible
      const m = cv.getBoundingClientRect(), r0 = sc && sc.getBoundingClientRect(); mid = m.bottom / P + 3.5 * k + 1; panel = null;
      if (mid + 3.5 * k > h - (small ? 82 : 92) && r0) { const q = r0.width / P / SW, pw2 = (SW - 24) * q; panel = [r0.left / P + 12 * q, r0.top / P + 12 * q, pw2, (SH - 24) * q].map(Math.round); k = Math.max(2, Math.min(k, Math.floor(pw2 * .94 / cols))); mid = panel[1] + panel[3] / 2; }
      const half = 3.5 * k; let x = Math.round(panel ? panel[0] + (panel[2] - cols * k) / 2 : (w - cols * k) / 2); cx = x + cols * k / 2; low = mid > h * .5 ? mid / h : .82;
      letters = [...word].map((ch, i) => { const [im, q] = layer(5 * k + 8, 7 * k + 8), [glow, q2] = layer(5 * k + 8, 7 * k + 8), cell = []; const f = FONT[ch] || FONT[" "]; for (let a = 0; a < 5; a++) { const b = parseInt(f.substr(a * 2, 2), 16); for (let j = 0; j < 7; j++) if (b >> j & 1) cell.push([2 + a * k, 2 + j * k, j]); }
        for (let o = 5; o > 0; o--) cell.forEach(([a, b]) => box(q, a - 1 + o, b - 1 + o, k + 2, k + 2, o > 3 ? "#0c0206" : "#7d4e0b")); cell.forEach(([a, b]) => box(q, a - 1, b - 1, k + 2, k + 2, "#ffd45e")); cell.forEach(([a, b, j]) => box(q, a, b, k, k, ["#ff6b66", "#f4505a", "#e63c4c", "#d42c42", "#bf2039", "#a81932", "#92132b"][j]));
        const r = Math.max(1, Math.round(k * .5)), m = (k - r) >> 1; q2.drawImage(im, 0, 0); cell.forEach(([a, b]) => { box(q, a + m, b + m, r, r, "#7f1c2f"); box(q2, a + m - 1, b + m, r + 2, r, "#ffb84a"); box(q2, a + m, b + m - 1, r, r + 2, "#ffb84a"); box(q2, a + m, b + m, r, r, "#fffbe2"); });
        const l = { im, glow, x: x - 2, y: Math.round(mid - half), i }; x += (ch === " " ? 4 : 6) * k; return l; });
      const names = small ? ["clawd", "alpinist", "bean", "fox"] : w > 520 ? ["clawd", "fox", "alpinist", "clawd", "bean", "bouncer", "clawd"] : ["fox", "alpinist", "clawd", "bean", "bouncer"];
      guests = names.map((n, i) => ({ n, x: Math.round(w * (i + .5) / names.length), col: COL[(i * 2 + 1) % 6 === 1 ? 5 : (i * 2) % 6], d: .45 + Math.abs(i - (names.length - 1) / 2) * .13, o: i % 2 * .5 }));
    };
    const draw = (dt) => {
      g.clearRect(0, 0, w, h); const left = end - t, fade = Math.min(1, t / .3, Math.max(0, left / .7));
      // the lower half of the page goes dark so the letters and dancers stand out
      const sh = g.createLinearGradient(0, h * (low - (small || low > .8 ? .13 : .3)), 0, h * Math.min(1, low + .07)); sh.addColorStop(0, "rgba(6,2,8,0)"); sh.addColorStop(1, "rgba(6,2,8," + .86 * fade + ")"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
      // slow light beams behind the letters
      g.save(); g.translate(cx, mid); g.globalAlpha = .13 * fade; g.fillStyle = "#ffd45e"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * .35; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * w); g.lineTo(Math.cos(a + .22) * w, Math.sin(a + .22) * w); g.fill(); } g.restore();
      const back = (b) => b.k === "spark" || b.k === "rocket";
      const one = (b) => {
        if (b.k === "rocket") { b.a += dt; const u = Math.min(1, b.a / b.life), y = h + (b.y1 - h) * (1 - (1 - u) ** 2); for (let i = 0; i < 6; i++) box(g, Math.round(b.x1), Math.round(y + i * 3), 2, 2, i < 2 ? "#fff3c9" : i < 4 ? b.c : "#6b3a10"); if (u >= 1) { b.dead = 1; burst(b.x1, b.y1, b.c); } return; }
        const q = Math.exp(-b.drag * dt); b.vx *= q; b.vy = b.vy * q + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.k === "spark") { b.a += dt; const u = b.a / b.life; if (u >= 1) { b.dead = 1; return; } if (u > .6 && Math.random() < .35) return; const z = u < .45 ? 3 : 2; g.globalAlpha = .4; box(g, Math.round(b.x - b.vx * .035), Math.round(b.y - b.vy * .035), 2, 2, b.c); g.globalAlpha = 1; box(g, Math.round(b.x), Math.round(b.y), z, z, u < .15 ? "#ffffff" : b.c); return; }
        if (b.y > h + 12) { b.dead = 1; return; }
        const f = Math.sin(t * b.s + b.o), x = Math.round(b.x + Math.sin(t * 2 + b.o) * 3), y = Math.round(b.y);
        if (b.k === "coin") { const m = Math.max(1, Math.round(Math.abs(f) * 6)); box(g, x - (m >> 1), y, m, 6, "#b97a16"); box(g, x - (m >> 1), y, Math.max(1, m - 1), 5, "#ffd45e"); if (m > 3) box(g, x, y + 1, 1, 3, "#fff6d0"); }
        else if (b.k === "ribbon") for (let i = 0; i < 9; i++) box(g, x + Math.round(Math.sin(t * 7 + b.o + i * .8) * 3), y - i * 2, 2, 2, b.c);
        else { const m = Math.max(1, Math.round(Math.abs(f) * b.z)); box(g, x, y, b.z, m, b.c); if (f < 0) { g.globalAlpha = .28; box(g, x, y, b.z, m, "#000"); g.globalAlpha = 1; } }
      };
      if (left > .3) while (todo.length && todo[0][0] <= t) todo.shift()[1]();
      for (const b of bitsP.slice()) if (back(b)) one(b);
      // dancers pop up from the bottom edge on the beat
      const beat = t * 2.3, old = ctx; ctx = g;
      for (const q of guests) { const u = Math.min(1, Math.max(0, (t - q.d) / .4)), v = Math.min(1, Math.max(0, .55 - left) / .5), e = u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2, y = h - 2 + (1 - e) * 115 + v * v * 115; if (u) { g.save(); g.translate(q.x, Math.round(y)); DANCE[q.n](beat + q.o, q.col); g.restore(); } }
      ctx = old;
      if (panel) { g.globalAlpha = fade; box(g, ...panel, "#1c0610"); g.globalAlpha = 1; }
      // letters fall in one by one, bounce, then ride a wave
      for (const l of letters) { const a = t - .12 - l.i * .09; if (a < 0) continue; const u = Math.min(1, a / .75), n = 7.5625, bo = u < 1 / 2.75 ? n * u * u : u < 2 / 2.75 ? n * (u - 1.5 / 2.75) ** 2 + .75 : u < 2.5 / 2.75 ? n * (u - 2.25 / 2.75) ** 2 + .9375 : n * (u - 2.625 / 2.75) ** 2 + .984, out = Math.max(0, .5 - left) / .5, y = l.y - (1 - bo) * (l.y + 90) + (u >= 1 ? Math.sin(t * 5 - l.i * .7) * 3 : 0) - out * out * (l.y + 100); g.drawImage(u < 1 || (Math.floor(t * 5) + l.i) % 3 ? l.glow : l.im, l.x, Math.round(y)); }
      for (const b of bitsP) if (!back(b)) one(b);
      if (bitsP.some((b) => b.dead)) bitsP = bitsP.filter((b) => !b.dead);
      if (t < .35) { g.fillStyle = "rgba(255,226,140," + (.4 * (1 - t / .35)).toFixed(3) + ")"; g.fillRect(0, 0, w, h); }
      c.style.opacity = Math.min(1, Math.max(0, left / .35));
    };
    const loop = (now) => { const dt = Math.min(.05, Math.max(0, (now - was) / 1000)); was = now; t += dt; if (t >= end) { run = 0; c.remove(); return; } draw(dt); run = requestAnimationFrame(loop); };
    return {
      go() {
        if (!c) { c = document.createElement("canvas"); c.className = "slot-party"; c.setAttribute("aria-hidden", "true"); g = c.getContext("2d"); }
        document.body.append(c); t = 0; end = 6.6; bitsP = []; todo = []; build(); const m = small ? .55 : 1;
        for (const [when, n] of [[0, 120], [.55, 80], [1.25, 80], [2.2, 80], [3.3, 100]]) { at(when, () => cannon(1, n * m | 0)); at(when + .08, () => cannon(-1, n * m | 0)); }
        for (const [when, x, y] of [[.25, .2, .24], [.6, .8, .2], [1.1, .5, .16], [1.7, .12, .36], [2.1, .88, .34], [2.7, .34, .18], [3.1, .68, .2], [3.7, .18, .24], [3.9, .82, .24], [4.1, .5, .14]]) at(when, () => rocket(x, y));
        for (let i = 0; i < 9; i++) at(.5 + i * .42, () => rain(46 * m | 0)); todo.sort((a, b) => a[0] - b[0]);
        const box2 = cv.closest(".slot"); if (box2 && box2.animate) box2.animate([0, 7, -6, 5, -4, 2, 0].map((v, i) => ({ transform: "translate(" + v + "px," + (i % 2 ? -v / 2 : v / 2) + "px)" })), 420);
        if (!run) { was = performance.now(); run = requestAnimationFrame(loop); }
      },
      stop() { if (run) end = Math.min(end, t + .55); },
    };
  })();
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

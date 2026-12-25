// The ALPNST climber: hangs by his ice axe from the T of the title and smokes a cigar.
// The sheet has five poses (86 x 124 art pixels each); the smoke is drawn live.
(function () {
  const cv = document.querySelector(".al-climber");
  if (!cv || !("IntersectionObserver" in window)) return;
  const ctx = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const FW = 86, FH = 124, L = 10, T = 10, W = 110, H = 134, K = 4; // room around him for smoke and cracks
  const REST = 0, SHUT = 1, MID = 2, PUFF = 3, OPEN = 4, TIP = [[75, 60], [75, 60], [74, 63], [67, 68], [75, 60]];
  const small = matchMedia("(max-width:820px)"); // shorter smoke there, so it stays off the title
  const CYCLE = 9.5, img = new Image();
  cv.width = W * K; cv.height = H * K;
  const pose = (t) => { const c = t % CYCLE; return c < 5 ? (c % 3.1 > 2.95 ? SHUT : REST) : c < 5.2 ? MID : c < 7.1 ? PUFF : c < 7.3 ? MID : c < 8.7 ? OPEN : REST; };
  // where the ash is, eased between poses so the smoke never tears
  const tip = (t) => { let x = 0, y = 0; for (let k = 0; k < 8; k++) { const p = TIP[pose(Math.max(0, t - k * .07))]; x += p[0] / 8; y += p[1] / 8; } return [x, y]; };
  const px = (x, y, w, h, col, a) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const draw = (t) => {
    ctx.setTransform(K, 0, 0, K, L * K, T * K); ctx.clearRect(-L, -T, W, H); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    // cracks where the pick went into the letter
    [[-1, 12, 3, 1], [-3, 11, 2, 1], [-5, 10, 2, 1], [-2, 13, 1, 2], [-3, 15, 1, 1], [0, 10, 1, 2], [-1, 9, 1, 1]].forEach(([x, y, w, h]) => px(x, y, w, h, "#000", 1));
    ctx.globalAlpha = 1;
    const f = pose(t); ctx.drawImage(img, f * FW, 0, FW, FH, 0, 0, FW, FH);
    const [ex, ey] = TIP[f];
    // ember: a slow glow, bright while he draws on it
    const hot = f === PUFF ? .75 + .25 * Math.sin(t * 9) : .3 + .15 * Math.sin(t * 2.3);
    ctx.globalCompositeOperation = "lighter"; for (const [r, a] of [[6, .1], [4, .16], [2, .3]]) for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); px(ex - w, ey + y, w * 2 + 1, 1, "#ff7a1f", a * hot); } ctx.globalCompositeOperation = "source-over";
    // two strands curl up from the ash; each bit started where the tip was when it left
    const LEN = small.matches ? 38 : 56;
    for (let i = 0; i < LEN; i++) {
      const [sx, sy] = tip(t - i / 15), y = (i < 8 ? ey + (sy - ey) * i / 8 : sy) - 4 - i, fade = Math.min(1, (LEN - i) / 30) * (f === PUFF && i < 10 ? .35 : 1);
      const a = Math.sin(i * .17 - t * 1.7) * Math.min(5, i * .13) + i * .05, b = Math.sin(i * .13 - t * 1.4 + 1.9) * Math.min(7, i * .15) + i * .1;
      px(sx + 1 + a, y, i < 12 ? 2 : 3, 1, i < 18 ? "#f4f4f8" : "#c3c6d4", .85 * fade);
      if (i > 5) px(sx + 1 + b, y, 1 + (i > 26), 1, "#a9adbf", .6 * fade);
    }
    // the breath out: a soft cloud that rolls away from his mouth
    const c = t % CYCLE - 7.4;
    if (c > 0 && c < 2.1) for (let i = 0; i < 16; i++) {
      const u = c - i * .06; if (u < 0 || u > 1.5) continue;
      const s = 1 - Math.exp(-u * 2.2), n = i * 2.4, x = 44 + s * (13 + (i % 5) * 3), y = 66 - s * 5 - u * u * 9 + Math.sin(n) * 5 * s, r = Math.round(1 + s * (2 + i % 3)), al = .5 * (1 - u / 1.5);
      for (let q = -r; q <= r; q++) { const w = Math.floor(Math.sqrt(r * r - q * q + .5)); px(x - w, y + q, w * 2 + 1, 1, i % 3 ? "#e9eaf0" : "#b9bdcc", al); }
    }
    ctx.globalAlpha = 1;
  };
  let on = false, raf = 0, t0 = performance.now();
  const tick = (now) => { const t = (now - t0) / 1000 + 4; draw(t); cv.style.setProperty("--sway", (Math.sin(t * 1.05) * 1.5).toFixed(3) + "deg"); raf = on ? requestAnimationFrame(tick) : 0; };
  new IntersectionObserver((es) => {
    on = es[es.length - 1].isIntersecting;
    if (!on || raf) return;
    if (!img.src) { img.onload = () => { if (reduce) draw(4); else if (on && !raf) raf = requestAnimationFrame(tick); }; img.src = cv.dataset.src; }
    else if (!reduce) raf = requestAnimationFrame(tick);
  }, { rootMargin: "120px" }).observe(cv);
})();

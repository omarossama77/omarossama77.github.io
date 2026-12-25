// The ALPNST climber: hangs by his ice axe from the T of the title, swings a little and smokes a cigar.
// The sheet has five poses (86 x 144 art pixels each); swing and smoke are drawn live.
(function () {
  const cv = document.querySelector(".al-climber");
  if (!cv || !("IntersectionObserver" in window)) return;
  const ctx = cv.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:820px)");
  const FW = 86, FH = 144, L = 26, T = 14, W = 142, H = 166, K = 3, PX = 1, PY = 12; // PX,PY: the pick, which he swings around
  const REST = 0, SHUT = 1, MID = 2, PUFF = 3, OPEN = 4, TIP = [[74,64],[74,64],[71,65],[58,67],[74,64]], MOUTH = [43, 65];
  const CYCLE = 9.5, img = new Image();
  cv.width = W * K; cv.height = H * K;
  const pose = (t) => { const c = ((t % CYCLE) + CYCLE) % CYCLE; return c < 5 ? (c % 3.1 > 2.95 ? SHUT : REST) : c < 5.2 ? MID : c < 7.1 ? PUFF : c < 7.3 ? MID : c < 8.7 ? OPEN : REST; };
  // swing in radians: a slow pendulum that grows and settles like a breeze
  const swing = (t) => (reduce ? 0 : (.085 + .03 * Math.sin(t * .37)) * Math.sin(t * 1.75));
  const world = (x, y, t) => { const a = swing(t), c = Math.cos(a), s = Math.sin(a); x -= PX; y -= PY; return [PX + x * c - y * s, PY + x * s + y * c]; };
  // where the glowing tip is, eased between poses so the smoke never tears
  const ember = (t) => { let x = 0, y = 0; for (let k = 0; k < 8; k++) { const p = TIP[pose(t - k * .07)]; x += p[0] / 8; y += p[1] / 8; } return world(x, y, t); };
  // one soft round puff, reused for all smoke
  const puff = document.createElement("canvas"); puff.width = puff.height = 48;
  { const p = puff.getContext("2d"), g = p.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, "rgba(232,234,242,1)"); g.addColorStop(.45, "rgba(222,225,236,.55)"); g.addColorStop(1, "rgba(205,209,224,0)"); p.fillStyle = g; p.fillRect(0, 0, 48, 48); }
  const dot = (x, y, r, a) => { if (a > .004) { ctx.globalAlpha = Math.min(1, a); ctx.drawImage(puff, x - r, y - r, r * 2, r * 2); } };

  // a thread of smoke: every bit keeps the place and the wobble it had when it left the tip
  const thread = (t, life, phase, wide, dense) => {
    for (let age = 0; age < life; age += .028) {
      const born = t - age, [x, y] = ember(born), u = age / life, amp = 5.5 * u * u + 2 * u;
      const curl = Math.sin(born * 2.3 + phase + age * .9) * amp + Math.sin(born * 5.1 + phase * 2) * amp * .28;
      const draw = pose(born) === PUFF ? .45 : 1; // less smoke while he pulls on it
      dot(x + curl + age * 1.6, y - 1 - 21 * age + 1.6 * age * age, .9 + u * wide, dense * draw * Math.pow(1 - u, 1.5) * Math.min(1, .35 + age * 4));
    }
  };
  const breath = (t) => {
    const c = ((t % CYCLE) + CYCLE) % CYCLE - 7.45;
    for (let i = 0; i < 26; i++) {
      const u = c - i * .038; if (u < 0 || u > 1.9) continue;
      const [mx, my] = world(MOUTH[0], MOUTH[1], t - u), s = 1 - Math.exp(-u * 2.6), n = i * 2.4;
      dot(mx + s * (17 + (i % 5) * 2.6) + Math.sin(n + u * 1.6) * 3 * s, my + 1 - s * 2 - u * u * 7 + Math.cos(n * 1.3 + u) * 5 * s, 1.4 + s * (5 + i % 4), .34 * Math.min(1, u * 9) * Math.pow(1 - u / 1.9, 1.4));
    }
  };

  const draw = (t) => {
    const f = pose(t), base = () => ctx.setTransform(K, 0, 0, K, L * K, T * K);
    base(); ctx.globalAlpha = 1; ctx.clearRect(-L, -T, W, H);
    // cracks where the pick went into the letter
    ctx.fillStyle = "#000"; [[-2, 12, 4, 1], [-4, 11, 2, 1], [-6, 10, 2, 1], [-2, 13, 1, 2], [-3, 15, 1, 1], [0, 10, 1, 2], [-1, 9, 1, 1]].forEach((r) => ctx.fillRect(...r));
    // him: turned around the pick, legs trailing behind the swing
    ctx.translate(PX, PY); ctx.rotate(swing(t)); ctx.translate(-PX, -PY); ctx.imageSmoothingEnabled = true;
    const HIP = 102, lag = reduce ? 0 : (swing(t - .32) - swing(t)) * 46;
    ctx.drawImage(img, f * FW, 0, FW, HIP, 0, 0, FW, HIP);
    for (let y = HIP; y < FH; y += 2) ctx.drawImage(img, f * FW, y, FW, 2, -lag * (y - HIP) / (FH - HIP), y, FW, 2.2);
    base();
    // ember: a slow glow, bright while he pulls on it
    const [ex, ey] = ember(t), hot = f === PUFF ? .8 + .2 * Math.sin(t * 9) : .32 + .12 * Math.sin(t * 2.3);
    ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 6); g.addColorStop(0, "rgba(255,170,60,.9)"); g.addColorStop(.35, "rgba(255,110,25,.45)"); g.addColorStop(1, "rgba(255,90,20,0)"); ctx.fillStyle = g; ctx.globalAlpha = hot; ctx.fillRect(ex - 6, ey - 6, 12, 12); ctx.globalCompositeOperation = "source-over";
    const life = small.matches ? 2.3 : 3;
    thread(t, life, 0, 2.6, .5); thread(t, life * .9, 2.1, 1.7, .32); breath(t);
    ctx.globalAlpha = 1;
  };

  let on = false, raf = 0; const t0 = performance.now();
  const tick = (now) => { draw((now - t0) / 1000 + 4); raf = on ? requestAnimationFrame(tick) : 0; };
  new IntersectionObserver((es) => {
    on = es[es.length - 1].isIntersecting;
    if (!on || raf) return;
    if (!reduce && img.complete && img.naturalWidth) raf = requestAnimationFrame(tick);
  }, { rootMargin: "400px" }).observe(cv);
  img.onload = () => { draw(4); if (on && !raf && !reduce) raf = requestAnimationFrame(tick); };
  img.src = cv.dataset.src;
})();

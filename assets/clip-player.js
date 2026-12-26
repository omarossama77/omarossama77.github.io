// Plays an mp4 on a canvas, frame by frame, for phones that refuse to start videos by themselves (iPhone in Low Power Mode).
// Only fetched when that happens. Same file, same quality as the real video; needs WebCodecs (iOS 16.4 and newer).
export const canPlay = () => "VideoDecoder" in window && "EncodedVideoChunk" in window;

// ---- reading the mp4: where every frame is, when it is shown, and which ones are key frames ----
function parse(buf) {
  const d = new DataView(buf), u32 = (p) => d.getUint32(p), name = (p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3));
  const boxes = (from, to) => { const out = []; for (let p = from; p + 8 <= to;) { let n = u32(p), h = 8; if (n === 1) { n = Number(d.getBigUint64(p + 8)); h = 16; } else if (n === 0) n = to - p; if (n < h) break; out.push({ t: name(p + 4), a: p + h, b: p + n }); p += n; } return out; };
  const kid = (box, ...path) => path.reduce((b, t) => b && boxes(b.a, b.b).find((x) => x.t === t), box);
  const moov = boxes(0, buf.byteLength).find((b) => b.t === "moov"); if (!moov) throw new Error("no moov");
  for (const trak of boxes(moov.a, moov.b).filter((b) => b.t === "trak")) {
    const mdia = kid(trak, "mdia"), st = kid(mdia, "minf", "stbl"), stsd = st && kid(st, "stsd"); if (!stsd || name(stsd.a + 12) !== "avc1") continue;
    const e = stsd.a + 8, w = d.getUint16(e + 32), h = d.getUint16(e + 34), avcC = boxes(e + 86, e + u32(e)).find((b) => b.t === "avcC"), mdhd = kid(mdia, "mdhd"), scale = u32(mdhd.a + (d.getUint8(mdhd.a) ? 20 : 12));
    const sz = kid(st, "stsz"), fixed = u32(sz.a + 4), n = u32(sz.a + 8), S = Array.from({ length: n }, (_, i) => ({ n: fixed || u32(sz.a + 12 + i * 4), key: false }));
    { const b = kid(st, "stts"); let i = 0, t = 0; for (let k = 0; k < u32(b.a + 4); k++) for (let c = u32(b.a + 8 + k * 8), dt = u32(b.a + 12 + k * 8); c-- && i < n;) { S[i].t = t; S[i++].dt = dt; t += dt; } }
    { const b = kid(st, "ctts"); let i = 0; if (b) for (let k = 0; k < u32(b.a + 4); k++) for (let c = u32(b.a + 8 + k * 8), o = d.getInt32(b.a + 12 + k * 8); c-- && i < n;) S[i++].t += o; }
    { const b = kid(st, "stss"); if (b) for (let k = 0; k < u32(b.a + 4); k++) S[u32(b.a + 8 + k * 4) - 1].key = true; else S.forEach((s) => { s.key = true; }); }
    { const c = kid(st, "stco"), c64 = kid(st, "co64"), b = kid(st, "stsc"), chunks = u32((c || c64).a + 4), m = u32(b.a + 4); let i = 0, k = 0;
      for (let q = 0; q < chunks; q++) { while (k + 1 < m && u32(b.a + 8 + (k + 1) * 12) <= q + 1) k++; let p = c ? u32(c.a + 8 + q * 4) : Number(d.getBigUint64(c64.a + 8 + q * 8)); for (let r = u32(b.a + 12 + k * 12); r-- && i < n;) { S[i].p = p; p += S[i++].n; } } }
    const first = S.reduce((m, s) => Math.min(m, s.t), Infinity); let end = 0;
    S.forEach((s) => { s.t = (s.t - first) / scale * 1e6; s.dt = s.dt / scale * 1e6; end = Math.max(end, s.t + s.dt); });
    const hex = [1, 2, 3].map((i) => d.getUint8(avcC.a + i).toString(16).padStart(2, "0")).join("");
    return { S, w, h, end, config: { codec: "avc1." + hex, codedWidth: w, codedHeight: h, description: new Uint8Array(buf, avcC.a, avcC.b - avcC.a) } };
  }
  throw new Error("no h264 track");
}

// ---- playing it in a loop ----
export async function clipPlayer(url, canvas) {
  const res = await fetch(url); if (!res.ok) throw new Error(res.status); const buf = await res.arrayBuffer(), film = parse(buf), { S } = film;
  if (!(await VideoDecoder.isConfigSupported(film.config)).supported) throw new Error("codec");
  canvas.width = film.w; canvas.height = film.h; const ctx = canvas.getContext("2d", { alpha: false });
  let dec = null, frames = [], i = 0, lap = 0, start = 0, raf = 0, ready, broken; const firstFrame = new Promise((r, x) => { ready = r; broken = x; });
  const stop = () => { cancelAnimationFrame(raf); raf = 0; frames.forEach((f) => f.close()); frames = []; if (dec && dec.state !== "closed") dec.close(); dec = null; };
  const feed = () => {
    while (dec && dec.state === "configured" && frames.length < 4 && dec.decodeQueueSize < 4) {
      const s = S[i]; dec.decode(new EncodedVideoChunk({ type: s.key ? "key" : "delta", timestamp: Math.round(s.t + lap * film.end), duration: Math.round(s.dt), data: new Uint8Array(buf, s.p, s.n) }));
      if (++i === S.length) { i = 0; lap++; }
      if (++fed > 8) break;
    }
    fed = 0;
  };
  let fed = 0;
  const tick = (now) => {
    raf = requestAnimationFrame(tick); feed(); if (!frames.length) return;
    if (!start || now - start - frames[0].timestamp / 1000 > 400) start = now - frames[0].timestamp / 1000; // begin, or pick up again after a hiccup
    let show = null; while (frames.length && frames[0].timestamp / 1000 <= now - start + 1) { if (show) show.close(); show = frames.shift(); }
    if (show) { ctx.drawImage(show, 0, 0, film.w, film.h); show.close(); ready(); }
  };
  const play = () => {
    if (raf) return; i = 0; lap = 0; start = 0;
    const me = dec = new VideoDecoder({ output: (f) => { if (dec === me) frames.push(f); else f.close(); }, error: (e) => { stop(); broken(e); } });
    dec.configure(film.config); raf = requestAnimationFrame(tick);
  };
  return { play, stop, firstFrame, get playing() { return !!raf; } };
}

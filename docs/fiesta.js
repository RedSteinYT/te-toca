// Sonidos (hechos en el momento, sin archivos: suenan igual sin internet) y confeti de T para las victorias
window.TTF = ({ on, T, cols, buzz }) => {
  let ac, bus, eco, ruido, cuenta = 0;
  // ctx permite probar los sonidos fuera de la app
  const arma = c => {
    ac = c; const com = ac.createDynamicsCompressor(); com.threshold.value = -15; com.knee.value = 14; com.ratio.value = 5; com.attack.value = .003; com.release.value = .18;
    bus = ac.createGain(); bus.gain.value = .95; bus.connect(com).connect(ac.destination);
    const n = ac.sampleRate, ir = ac.createBuffer(2, n * 1.5 | 0, n); for (const k of [0, 1]) { const d = ir.getChannelData(k); let z = 0; for (let i = 0; i < d.length; i++) { z += ((Math.random() * 2 - 1) - z) * .45; d[i] = z * Math.pow(1 - i / d.length, 3.2); } }
    eco = ac.createConvolver(); eco.buffer = ir; const g = ac.createGain(); g.gain.value = .55; eco.connect(g).connect(bus);
    ruido = ac.createBuffer(1, n * 2, n); const r = ruido.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
  };
  const wake = () => { try { if (!ac) arma(new (window.AudioContext || window.webkitAudioContext)()); if (ac.state !== "running") ac.resume(); } catch {} };
  const listo = () => { cuenta++; return !!(ac && on()); }, sal = (g, s) => { g.connect(bus); if (s) { const e = ac.createGain(); e.gain.value = s; g.connect(e).connect(eco); } };
  const env = (t, v, a, d) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
  // una voz con tono · un golpe de ruido
  const voz = (f, at, d, v = .2, o = {}) => { const t = ac.currentTime + at, w = ac.createOscillator(), g = env(t, v, o.a || .004, d); w.type = o.w || "sine"; w.frequency.setValueAtTime(f, t); if (o.f2) w.frequency.exponentialRampToValueAtTime(o.f2, t + (o.g || d)); if (o.det) w.detune.value = o.det; let s = w; if (o.lp) { const q = ac.createBiquadFilter(); q.type = o.bp ? "bandpass" : "lowpass"; q.Q.value = o.q || .8; q.frequency.setValueAtTime(o.lp, t); if (o.lp2) q.frequency.exponentialRampToValueAtTime(o.lp2, t + d * .6); s = w.connect(q); } if (o.vib) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = o.vib; k.gain.value = f * .014; l.connect(k).connect(w.frequency); l.start(t); l.stop(t + d + .1); } s.connect(g); sal(g, o.eco); w.start(t); w.stop(t + (o.a || .004) + d + .03); };
  const golpe = (at, d, v = .2, hz = 1500, o = {}) => { const t = ac.currentTime + at, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = env(t, v, o.a || .002, d); s.buffer = ruido; q.type = o.t || "bandpass"; q.Q.value = o.q || 1; q.frequency.setValueAtTime(hz, t); if (o.hz2) q.frequency.exponentialRampToValueAtTime(o.hz2, t + d); s.connect(q).connect(g); sal(g, o.eco); s.start(t, Math.random()); s.stop(t + (o.a || .002) + d + .03); };
  // instrumentos
  const mar = (f, at = 0, v = .3, d = .34) => { voz(f, at, d, v, { eco: .12 }); voz(f * 4, at, .07, v * .28); golpe(at, .012, v * .3, 2600); };
  const cam = (f, at = 0, v = .16, d = .9) => { voz(f, at, d, v, { eco: .3 }); voz(f * 2.01, at, d * .6, v * .42, { eco: .2 }); voz(f * 3.02, at, d * .3, v * .22); };
  const bro = (f, at, d, v = .1) => { for (const x of [-7, 6]) voz(f, at, d, v, { w: "sawtooth", det: x, a: .02, lp: f * 2.2, lp2: f * 5, eco: .22 }); voz(f, at, d, v * .9, { w: "triangle", a: .015 }); };
  const tam = (at, v = .5) => { voz(150, at, .24, v, { f2: 48, g: .12 }); golpe(at, .05, v * .35, 420, { t: "lowpass" }); };
  const mad = (f, at, v = .24) => { voz(f, at, .05, v, { f2: f * .82 }); golpe(at, .018, v * .55, f * 2.2, { q: 3 }); };
  const chis = (at, v = .13) => [2093, 2637, 3136, 3951].forEach((f, i) => cam(f, at + i * .055, v * (1 - i * .16), .4));
  const L = f => (...a) => { if (listo()) f(...a); };
  let pe = 0; const P5 = [523, 587, 659, 784, 698];
  const SND = {
    cuenta: () => cuenta,
    tap: L(() => { voz(720, 0, .045, .1, { f2: 480 }); golpe(0, .014, .06, 2400); }),
    n: L(() => mar(P5[pe++ % 5], 0, .19)),
    ok: L(() => { mar(784, 0, .24); mar(1175, .085, .26, .42); cam(2349, .1, .05, .5); }),
    bad: L(() => { mar(330, 0, .3, .26); voz(330, 0, .2, .2, { w: "triangle" }); mar(247, .15, .34, .42); voz(247, .15, .36, .26, { w: "triangle", f2: 220 }); voz(494, .15, .3, .08, { w: "triangle", f2: 440 }); }),
    skip: L(() => golpe(0, .22, .7, 480, { hz2: 2600, a: .05, q: 1.3 })),
    tick: L(s => { const u = s && s <= 3; mad(u ? 1480 : 1110, 0, u ? .32 : .22); if (u) mad(1480, .12, .16); }),
    cuenta3: L(n => { mar(n === 1 ? 659 : n === 2 ? 587 : 523, 0, .27); tam(0, .28); }),
    go: L(() => { [523, 659, 784].forEach((f, i) => mar(f, i * .07, .22)); cam(1568, .2, .12, .8); golpe(.02, .26, .12, 700, { hz2: 4200, a: .12 }); }),
    turno: L(() => { cam(880, 0, .13, .5); cam(1175, .11, .15, .8); }),
    tiempo: L(() => { for (const t of [0, .2, .4]) { cam(1319, t, .17, .34); cam(1047, t + .09, .14, .34); } tam(.62, .5); cam(523, .62, .16, 1.1); }),
    drama: L(() => { tam(0, .6); bro(220, .02, .9, .09); bro(294, .02, .9, .08); bro(349, .02, .9, .08); golpe(0, .12, .35, 800); tam(.34, .4); }),
    aviso: L(() => { cam(659, 0, .15, .6); cam(523, .17, .15, .9); }),
    empate: L(() => { mar(523, 0, .22); mar(523, .16, .22); cam(784, .32, .12, .9); cam(659, .32, .1, .9); }),
    pierde: L(() => { [[392, 0, .2], [370, .22, .2], [349, .44, .2]].forEach(([f, t, d]) => bro(f, t, d, .12)); for (const x of [-7, 6]) voz(330, .68, .75, .13, { w: "sawtooth", det: x, a: .02, lp: 1100, lp2: 500, f2: 294, vib: 6, eco: .2 }); }),
    win: L((p = 1) => {
      if (p < 1) { [523, 659, 784, 1047].forEach((f, i) => mar(f, i * .075, .22)); cam(1319, .32, .13, .9); cam(1568, .32, .11, .9); return chis(.42, .07); }
      const Q = .125; [[392, 0, .1], [392, Q, .1], [392, 2 * Q, .1], [523, 3 * Q, .3], [659, 5.6 * Q, .13], [523, 6.8 * Q, .13]].forEach(([f, t, d]) => { bro(f, t, d, .15); bro(f * 1.5, t, d, .06); });
      const f = 8.2 * Q; for (const [n, v] of [[523, .12], [659, .1], [784, .11], [1047, .09]]) bro(n, f, 1.15, v); [0, 3 * Q, 5.6 * Q].forEach(t => tam(t, .42)); tam(f, .65); golpe(f, 1.1, .16, 6500, { t: "highpass" }); chis(f + .12, .12); chis(f + .5, .08);
    }),
    pop: L(() => { voz(210, 0, .09, .36, { f2: 720 }); golpe(0, .1, .6, 1300); golpe(.05, .5, .07, 5200, { t: "highpass" }); }),
    // cosas de la mesa
    carta: L((v = 1) => { golpe(0, .055, .85 * v, 2300, { hz2: 900, q: .7 }); golpe(.045, .03, .4 * v, 600, { t: "lowpass" }); }),
    reparte: L(() => { for (let i = 0; i < 6; i++) { golpe(i * .075, .05, .7, 2100 + i * 160, { hz2: 900, q: .7 }); } }),
    dado: L(() => { let t = 0; for (let i = 0; i < 8; i++) { mad(680 + Math.random() * 620, t, .24 - i * .014); t += .035 + i * .011; } }),
    ficha: L(() => { for (const [t, f] of [[0, 3100], [.045, 3650], [.085, 2900]]) { voz(f, t, .07, .14); voz(f * 1.52, t, .04, .07); golpe(t, .012, .12, 4200); } }),
    paga: L(() => { for (let i = 0; i < 6; i++) voz(2700 + (i * 7 % 5) * 260, i * .05, .08, .07); cam(1175, .24, .13, .5); cam(1760, .33, .14, .8); }),
    pieza: L((v = 1) => { voz(230, 0, .07, .4 * v, { f2: 95 }); mad(560, 0, .3 * v); golpe(0, .03, .4 * v, 1100, { q: .8 }); }),
    come: L(() => { voz(230, 0, .07, .42, { f2: 95 }); golpe(0, .03, .3, 1100); mar(587, .06, .26); mar(880, .13, .28); }),
    jaque: L(() => { bro(440, 0, .13, .08); bro(466, .15, .34, .09); tam(0, .4); }),
    corona: L(() => { [659, 784, 988, 1319].forEach((f, i) => cam(f, i * .07, .12, .5)); }),
    cae: L(() => { voz(880, 0, .2, .13, { f2: 260 }); voz(230, .2, .08, .4, { f2: 95 }); mad(560, .2, .3); golpe(.2, .03, .3, 1100); voz(210, .3, .05, .16, { f2: 100 }); }),
    agua: L(() => { golpe(0, .34, .3, 1100, { hz2: 320, a: .012, eco: .2 }); voz(420, .13, .09, .2, { f2: 1150 }); voz(520, .25, .07, .13, { f2: 1350 }); }),
    toca: L(() => { tam(0, .75); golpe(0, .42, .5, 1500, { t: "lowpass", hz2: 160, eco: .15 }); golpe(0, .16, .7, 850, { hz2: 420 }); cam(622, .02, .12, .5); }),
    hunde: L(() => { tam(0, .85); golpe(0, .8, .55, 1900, { t: "lowpass", hz2: 110, eco: .2 }); voz(330, .25, .8, .12, { w: "triangle", f2: 70 }); for (let i = 0; i < 6; i++) voz(300 + i * 60, .55 + i * .085, .06, .12, { f2: 760 + i * 90 }); }),
    boom: L(() => { voz(120, 0, 1, .8, { f2: 30 }); golpe(0, 1.3, .9, 2800, { t: "lowpass", hz2: 90, eco: .4 }); golpe(0, .09, .5, 3000); for (let i = 0; i < 7; i++) golpe(.25 + Math.random() * .7, .04, .14, 900 + Math.random() * 1600); }),
    mecha: L((a, p = 0) => mad((a ? 1050 : 840) * (1 + p * .35), 0, .2 + p * .12)),
    burra: L((n = 2) => { for (let i = 0; i < n; i++) { const t = i * .62; voz(560, t, .2, .45, { w: "sawtooth", a: .03, f2: 800, lp: 1500, bp: 1, q: 2.2, eco: .1 }); voz(310, t + .24, .32, .62, { w: "sawtooth", a: .02, f2: 205, lp: 900, bp: 1, q: 1.6, vib: 24, eco: .1 }); } }),
    misterio: L(() => { [659, 622, 494].forEach((f, i) => cam(f, i * .15, .14, .8)); voz(123, 0, .9, .14, { w: "triangle", a: .1, eco: .3 }); }),
    noche: L(() => { voz(290, 0, .5, .13, { a: .22, f2: 560, w: "triangle", lp: 1400, eco: .8 }); voz(560, .45, 1.1, .16, { a: .12, f2: 340, g: 1.2, w: "triangle", lp: 1400, vib: 5, eco: .9 }); }),
    alba: L(() => { [[0, 2300], [.12, 2700], [.24, 2500], [.62, 2850], [.73, 2450]].forEach(([t, f]) => voz(f, t, .08, .08, { f2: f * 1.3, eco: .4 })); [392, 523, 659].forEach((f, i) => cam(f, .15 + i * .16, .1, 1)); }),
  };

  // ---------- confeti ----------
  const cv = document.createElement("canvas"); cv.id = "fiesta"; cv.setAttribute("aria-hidden", "true"); cv.hidden = true; document.body.append(cv);
  const quieto = window.matchMedia("(prefers-reduced-motion:reduce)"), DIB = cols.flatMap(c => ["yay", "wink", "side"].map(f => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(T(c, f).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="144"')); return { c, i }; }));
  const lum = h => { const f = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  let F = null;
  const pinta = (x, p, z) => { // una T: el dibujo real, o una T simple si aún no carga
    const w = p.z, h = w * 1.2; x.setTransform(z * p.co, z * p.si, -z * p.si * p.k, z * p.co * p.k, p.x * z, p.y * z);
    if (p.d.i.complete && p.d.i.naturalWidth) x.drawImage(p.d.i, -w / 2, -h / 2, w, h); else { x.fillStyle = p.d.c; x.fillRect(-w / 2, -h * .3, w, h * .32); x.fillRect(-w * .17, -h * .3, w * .34, h * .78); }
  };
  const suelta = (W, H, n, de) => { // de: -1 cañón izquierdo, 1 derecho, 0 lluvia
    for (let q = 0; q < n; q++) { const v = Math.sqrt(H) * (30 + Math.random() * 27), a = (de < 0 ? -62 : -118) * Math.PI / 180 + (Math.random() - .5) * .8, r = Math.random() * 6.3;
      F.p.push({ d: F.d[Math.random() * F.d.length | 0], z: 17 + Math.random() ** 1.6 * 21, x: de ? (de < 0 ? -10 : W + 10) : Math.random() * W, y: de ? H * .92 : -20 - Math.random() * H * .5, vx: de ? Math.cos(a) * v : (Math.random() - .5) * 60, vy: de ? Math.sin(a) * v : 60 + Math.random() * 90, r, vr: (Math.random() - .5) * 9, g: Math.random() * 6.3, vg: 3 + Math.random() * 6, s: Math.random() * 6.3, lim: 120 + Math.random() * 130 }); }
  };
  const cuadro = t => {
    if (!F) return; const dt = Math.min(.034, (t - (F.u || t)) / 1000); F.u = t; F.t += dt; const W = innerWidth, H = innerHeight, z = F.z; if (cv.width !== (W * z | 0) || cv.height !== (H * z | 0)) { cv.width = W * z; cv.height = H * z; }
    while (F.cola.length && F.cola[0][0] <= F.t) { const [, n, de] = F.cola.shift(); suelta(W, H, n, de); }
    const x = cv.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); if (F.fin) F.a -= dt * 3.2; if (F.a <= 0) return apaga(); x.globalAlpha = Math.min(1, F.a);
    F.p = F.p.filter(p => { const fr = Math.exp(-dt * 1.9); p.vx *= fr; p.vy = p.vy * (p.vy < 0 ? fr : 1) + 560 * dt; if (p.vy > p.lim) p.vy = p.lim; p.s += dt * 2.6; p.x += (p.vx + Math.sin(p.s) * 26) * dt; p.y += p.vy * dt; p.r += p.vr * dt * (p.vy > 0 ? .55 : 1); p.g += p.vg * dt; p.k = .35 + .65 * Math.abs(Math.cos(p.g)); p.co = Math.cos(p.r); p.si = Math.sin(p.r); if (p.y > H + 30) return false; pinta(x, p, z); return true; });
    if (!F.p.length && !F.cola.length) return apaga(); requestAnimationFrame(cuadro);
  };
  const apaga = () => { F = null; cv.hidden = true; cv.width = cv.height = 1; };
  const fiesta = (p = 1) => {
    if (quieto.matches || document.hidden) return; const b = (getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255]).slice(0, 3).map(Number), y = lum("#" + b.map(v => v.toString(16).padStart(2, "0")).join("")), d = DIB.filter(q => { const x = lum(q.c); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) > 1.3; }), nu = !F, m = Math.min(1.5, Math.max(.85, innerWidth * innerHeight / 300000));
    F = { p: F && !F.fin ? F.p : [], d, t: 0, a: 1, z: Math.min(2, devicePixelRatio || 1), ini: performance.now(), cola: p < 1 ? [[0, 18 * m * p * 1.6 | 0, -1], [0, 18 * m * p * 1.6 | 0, 1], [.25, 22 * m * p | 0, 0]] : [[0, 26 * m | 0, -1], [0, 26 * m | 0, 1], [.35, 26 * m | 0, 0], [.75, 16 * m | 0, -1], [.75, 16 * m | 0, 1], [1.5, 24 * m | 0, 0]] };
    cv.hidden = false; if (nu) requestAnimationFrame(cuadro);
  };
  // al pasar a otra pantalla el confeti se despide solo
  const corta = () => { if (F && performance.now() - F.ini > 350) F.fin = 1; };
  const gana = (p = 1) => { SND.win(p); if (on()) SND.pop(); fiesta(p); buzz(p < 1 ? [50, 40, 110] : [80, 60, 80, 60, 220]); };
  return { SND, wake, gana, fiesta, corta, arma, estado: () => F && { n: F.p.length, t: F.t } };
};

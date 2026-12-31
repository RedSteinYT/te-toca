// Sonidos (hechos en el momento, sin archivos: suenan igual sin internet; solo las palabras de las reacciones están grabadas) y confeti de T para las victorias
window.TTF = ({ on, T, cols, buzz }) => {
  let ac, bus, eco, ruido, cuenta = 0, des = 0, agu = 1, vol = 1; // des: segundos que falta para que suene, para ir junto con el movimiento. agu y vol: qué tan agudo y qué tan fuerte, para las reacciones
  // ctx permite probar los sonidos fuera de la app
  const arma = c => {
    ac = c; const com = ac.createDynamicsCompressor(); com.threshold.value = -15; com.knee.value = 14; com.ratio.value = 5; com.attack.value = .003; com.release.value = .18;
    bus = ac.createGain(); bus.gain.value = .95; bus.connect(com).connect(ac.destination);
    const n = ac.sampleRate, ir = ac.createBuffer(2, n * 1.5 | 0, n); for (const k of [0, 1]) { const d = ir.getChannelData(k); let z = 0; for (let i = 0; i < d.length; i++) { z += ((Math.random() * 2 - 1) - z) * .45; d[i] = z * Math.pow(1 - i / d.length, 3.2); } }
    eco = ac.createConvolver(); eco.buffer = ir; const g = ac.createGain(); g.gain.value = .55; eco.connect(g).connect(bus);
    ruido = ac.createBuffer(1, n * 2, n); const r = ruido.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
  };
  const wake = () => { try { if (!ac) arma(new (window.AudioContext || window.webkitAudioContext)()); if (ac.state !== "running") ac.resume(); } catch {} };
  const listo = () => { cuenta++; return !!(ac && on()); }, sal = (g, s) => { g.connect(via ? via[0] : bus); if (s) { const e = ac.createGain(); e.gain.value = s; g.connect(e).connect(via ? via[1] : eco); } };
  // Una tonada (la de Te Toca o la de una fiesta) sale por su propia puerta: mientras suena no se encima otra, y se apaga suave al salir del inicio
  let via = null, ton = null, tope = 0, hasta = 0; const tonada = f => { if (ac.currentTime < hasta) return; ton = [ac.createGain(), ac.createGain()]; ton[0].connect(bus); ton[1].connect(eco); via = ton; tope = 0; try { f(); } finally { via = null; } hasta = tope; };
  const env = (t, v, a, d) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * vol), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
  // una voz con tono · un golpe de ruido
  const voz = (f, at, d, v = .2, o = {}) => { const t = ac.currentTime + des + at, w = ac.createOscillator(), g = env(t, v, o.a || .004, d); w.type = o.w || "sine"; w.frequency.setValueAtTime(f * agu, t); if (o.f2) w.frequency.exponentialRampToValueAtTime(o.f2 * agu, t + (o.g || d)); if (o.det) w.detune.value = o.det; let s = w; if (o.lp) { const q = ac.createBiquadFilter(); q.type = o.bp ? "bandpass" : "lowpass"; q.Q.value = o.q || .8; q.frequency.setValueAtTime(o.lp, t); if (o.lp2) q.frequency.exponentialRampToValueAtTime(o.lp2, t + d * .6); s = w.connect(q); } if (o.vib) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = o.vib; k.gain.value = f * .014; l.connect(k).connect(w.frequency); l.start(t); l.stop(t + d + .1); } s.connect(g); sal(g, o.eco); w.start(t); w.stop(t + (o.a || .004) + d + .03); tope = Math.max(tope, t + d); };
  const golpe = (at, d, v = .2, hz = 1500, o = {}) => { const t = ac.currentTime + des + at, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = env(t, v, o.a || .002, d); s.buffer = ruido; q.type = o.t || "bandpass"; q.Q.value = o.q || 1; q.frequency.setValueAtTime(hz, t); if (o.hz2) q.frequency.exponentialRampToValueAtTime(o.hz2, t + d); s.connect(q).connect(g); sal(g, o.eco); s.start(t, Math.random()); s.stop(t + (o.a || .002) + d + .03); tope = Math.max(tope, t + d); };
  // instrumentos
  const mar = (f, at = 0, v = .3, d = .34) => { voz(f, at, d, v, { eco: .12 }); voz(f * 4, at, .07, v * .28); golpe(at, .012, v * .3, 2600); };
  const cam = (f, at = 0, v = .16, d = .9) => { voz(f, at, d, v, { eco: .3 }); voz(f * 2.01, at, d * .6, v * .42, { eco: .2 }); voz(f * 3.02, at, d * .3, v * .22); };
  const bro = (f, at, d, v = .1) => { for (const x of [-7, 6]) voz(f, at, d, v, { w: "sawtooth", det: x, a: .02, lp: f * 2.2, lp2: f * 5, eco: .22 }); voz(f, at, d, v * .9, { w: "triangle", a: .015 }); };
  const tam = (at, v = .5) => { voz(150, at, .24, v, { f2: 48, g: .12 }); golpe(at, .05, v * .35, 420, { t: "lowpass" }); };
  const mad = (f, at, v = .24) => { voz(f, at, .05, v, { f2: f * .82 }); golpe(at, .018, v * .55, f * 2.2, { q: 3 }); };
  const chis = (at, v = .13) => [2093, 2637, 3136, 3951].forEach((f, i) => cam(f, at + i * .055, v * (1 - i * .16), .4));
  // Rebuzno: "hii" agudo y apretado al tomar aire, "haa" grave y rasposo al soltarlo. Cada parte pasa por las resonancias de la garganta
  const curva = (() => { const c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 3.2); } return c; })();
  const gar = (at, d, f, F, v, o = {}) => { const t = ac.currentTime + des + at, w = ac.createOscillator(), w2 = ac.createOscillator(), m = ac.createGain(), sh = ac.createWaveShaper(), am = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), n = ac.createBufferSource(), ng = ac.createGain();
    w.type = "sawtooth"; w2.type = "square"; [w, w2].forEach((x, q) => { f.forEach(([k, hz]) => k ? x.frequency.linearRampToValueAtTime(hz * agu * (q ? .502 : 1), t + k * d) : x.frequency.setValueAtTime(hz * agu * (q ? .502 : 1), t)); const u = ac.createGain(); u.gain.value = q ? o.sub || .15 : .8; x.connect(u).connect(m); x.start(t); x.stop(t + d + .05); });
    n.buffer = ruido; ng.gain.value = o.aire || .25; n.connect(ng).connect(m); n.start(t, Math.random()); n.stop(t + d + .05); l.type = "sawtooth"; l.frequency.value = o.ras || 28; lg.gain.value = o.asp || .3; am.gain.value = 1 - (o.asp || .3); l.connect(lg).connect(am.gain); l.start(t); l.stop(t + d + .05); sh.curve = curva; m.connect(am).connect(sh);
    F.forEach(([hz, q, k, hz2]) => { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(hz, t); if (hz2) b.frequency.linearRampToValueAtTime(hz2, t + d); bg.gain.value = k; sh.connect(b).connect(bg).connect(g); }); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * vol, t + (o.a || .05)); g.gain.setValueAtTime(v * vol, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); sal(g, .12); };
  const hii = (at, k = 1, d = .36) => gar(at, d, [[0, 480 * k], [.35, 760 * k], [1, 690 * k]], [[1250, 5, 1, 1700], [2700, 7, .8], [720, 4, .4]], .5, { aire: .5, ras: 42, asp: .16, a: .07 });
  const haa = (at, k = 1, d = .52) => gar(at, d, [[0, 330 * k], [.12, 262 * k], [.6, 215 * k], [1, 160 * k]], [[820, 3.5, 1.3, 640], [1250, 5, .9, 1050], [2500, 7, .3], [300, 2, .5]], .8, { aire: .22, ras: 27, asp: .42, sub: .4, a: .03 });
  const L = f => (...a) => { if (listo()) f(...a); };
  let pe = 0; const P5 = [523, 587, 659, 784, 698];
  const BURRITO = [[0, .34, 0], [.33, .5, 1], [.86, .32, 0], [1.16, .5, 1], [1.7, .28, 0], [1.96, .46, 1], [2.45, .3, 0], [2.74, .82, 1]];
  let ges = null, boca = null, frases = null, timbre = 1, qv = null; const GV = {}, GES = { aplauso: "bravo", jugadon: "jugadon", bien: "bienahi", risa: "jaja", casi: "uycasi", bostezo: "bostezo", suerte: "suerte", toca: "gallo" };
  const SND = {
    BURRITO, en: (ms, k, ...a) => { des = Math.max(0, ms) / 1000; try { SND[k](...a); } finally { des = 0; } }, // el mismo sonido, más tarde
    cuenta: () => cuenta,
    // Lo que dicen las reacciones viene grabado en un solo archivo, que se trae al entrar a una sala. Si no llega, suenan igual, sin palabras
    voces: b => b ? frases = b : frases || (qv = qv || fetch("voces.mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((ok, no) => { const p = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000).decodeAudioData(a, ok, no); if (p && p.catch) p.catch(no); })).then(x => { frases = x; }).catch(() => { qv = null; })),
    // Las reacciones de las salas (gestos.js). Los efectos salen por una puerta y la voz por otra (boca), para que bajen mientras alguien habla. n: cuántas van seguidas; cada una suena un poquito más aguda y apaga suave la anterior de la misma persona (de). tono: la voz de cada quien, un poco más grave o más aguda
    gesto: (k, n = 0, de = "", tono = 1) => { if (!listo()) return; if (!ges && window.TTGES) ges = window.TTGES.sonidos({ voz, golpe, gar, sal, nodo: () => ({ ac, des, ruido, agu, vol, frases, timbre, efe: via, boca }) }); const ya = GV[de], p = [0, 1, 2].map(() => ac.createGain()); if (n > 0 && ya) for (const { gain: g } of ya) { g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(0, ac.currentTime, .03); } p[0].connect(bus); p[1].connect(eco); p[2].connect(bus); GV[de] = p;
      agu = 2 ** (Math.min(7, n) / 12); vol = ges && ges.NIV[k] || 1; via = p; boca = p[2]; timbre = tono; try { if (GES[k]) SND[GES[k]](); else if (ges && ges.D[k]) ges.D[k](); } finally { agu = vol = timbre = 1; via = null; } },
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
    // el burrito: arranca, agarra vuelo, se cansa y bufa. BURRITO dice cuándo suena cada parte, para mover la boca igual
    burra: L((n = 4) => { BURRITO.slice(0, n * 2).forEach(([t, d, a], i) => (a ? haa : hii)(t, 1 + Math.min(i, 5) * .02 - (i > 5 ? .1 : 0), d)); if (n > 3) for (const q of [0, .13, .24]) golpe(3.62 + q, .1, .42 - q, 260, { t: "lowpass", a: .02 }); }),
    // movimientos
    vuelo: L((v = 1) => golpe(0, .2, .2 * v, 600, { hz2: 2300, a: .06, q: .9 })),
    baja: L((v = 1) => { golpe(0, .05, .9 * v, 1900, { hz2: 700, q: .7 }); voz(170, 0, .06, .3 * v, { f2: 80 }); }),
    // Lápiz sobre papel: tres rasgueos cortos. Risa: el teléfono se malogró
    lapiz: L((v = 1) => { for (let i = 0; i < 3; i++) golpe(i * .062 + Math.random() * .012, .045, (.2 + Math.random() * .1) * v, 3300 + Math.random() * 1500, { hz2: 2400, a: .012, q: 1.1 }); }),
    // Reacciones de las salas: palmas con silbido, estrellas, pulgar arriba, carcajada, casi casi, bostezo, trébol y gallo
    bravo: L(() => { for (let i = 0; i < 44; i++) { const t = Math.random() ** .8 * 1.05; golpe(t, .028, .92 * (1 - t / 1.05 * .7), 950 + Math.random() * 1500, { q: 1 }); } voz(1750, .12, .16, .07, { f2: 2700, a: .03 }); voz(2500, .32, .24, .07, { f2: 1900, a: .02 }); }),
    jugadon: L(() => { [523, 659, 784, 1047].forEach((f, i) => mar(f, i * .055, .2)); for (const f of [523, 659, 784]) bro(f, .24, .34, .055); chis(.3, .07); }),
    bienahi: L(() => { mar(784, 0, .24, .16); mar(1047, .11, .27, .4); cam(2093, .13, .05, .5); }),
    jaja: L(() => { [[0, 1], [.15, 1.06], [.3, .98], [.45, .9], [.61, .8]].forEach(([t, k]) => gar(t, .115, [[0, 330 * k], [.3, 300 * k], [1, 235 * k]], [[860, 4, 1.1, 780], [1320, 5, .8], [2600, 7, .25]], .52, { aire: .55, ras: 30, asp: .08, a: .018 })); }),
    uycasi: L(() => { gar(0, .62, [[0, 250], [.3, 430], [.55, 400], [1, 170]], [[340, 4, 1.3, 300], [760, 5, .5, 620], [2300, 7, .12]], .25, { aire: .2, ras: 30, asp: .05, a: .06 }); mad(420, .66, .22); mad(330, .78, .2); }),
    bostezo: L(() => gar(0, 1.25, [[0, 165], [.28, 300], [.5, 285], [1, 105]], [[480, 3, .8, 380], [980, 4, .7, 620], [2300, 6, .2]], .46, { aire: .6, ras: 24, asp: .07, a: .34 })),
    suerte: L(() => { for (let i = 0; i < 6; i++) voz(2350 + (i % 2) * 420, i * .055, .05, .16, { f2: 2650 + (i % 2) * 300 }); cam(2093, .36, .13, .5); voz(330, .52, .09, .2, { w: "triangle", f2: 290 }); voz(262, .64, .16, .2, { w: "triangle", f2: 220 }); }),
    gallo: L(() => { const F = [[1450, 5, 1.1], [2700, 7, .8], [760, 4, .5]], q = (at, d, f) => gar(at, d, f, F, .48, { aire: .3, ras: 46, asp: .12, a: .02 }); q(0, .1, [[0, 520], [1, 620]]); q(.15, .1, [[0, 560], [1, 660]]); q(.3, .15, [[0, 640], [1, 780]]); q(.48, .72, [[0, 760], [.14, 980], [.55, 900], [1, 480]]); }),
    risa: L(() => { [[0, 640], [.13, 700], [.26, 620], [.39, 560], [.53, 470]].forEach(([t, f], i) => { voz(f, t, .085, .24, { f2: f * .8, w: "triangle", a: .012, lp: 2400, eco: .1 }); golpe(t, .03, .1, 1900, { q: .8 }); }); mad(330, .7, .2); }),
    desliza: L((v = 1) => golpe(0, .13, .42 * v, 3200, { hz2: 1500, a: .035, q: .8 })),
    arrebata: L(() => { golpe(0, .16, .6, 900, { hz2: 3600, a: .05, q: 1.1 }); voz(420, .02, .15, .12, { f2: 1250, w: "triangle" }); golpe(.17, .04, .6, 2100, { hz2: 900 }); }),
    baraja: L(() => { for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) golpe(k * .34 + i * .019, .014, .34 + i * .012, 2600 - i * 60, { q: 1.4 }); golpe(.62, .16, .4, 1500, { hz2: 3000, a: .05 }); }),
    mazo: L((n = 7, p = .07) => { for (let i = 0; i < Math.min(n, 26); i++) golpe(i * p, .045, .62, 1900 + i % 5 * 190, { hz2: 900, q: .7 }); }),
    brinco: L((i = 0) => { const f = 330 * Math.pow(1.095, Math.min(i, 12)); voz(f, 0, .06, .2, { f2: f * 1.55, w: "triangle" }); mad(f * 1.7, .045, .15); }),
    boing: L(() => { for (let i = 0; i < 4; i++) voz(190 + i * 55, i * .075, .13, .42 - i * .08, { f2: 470 + i * 70, g: .07, w: "triangle" }); }),
    ay: L(() => { voz(1250, 0, .5, .2, { f2: 230, w: "triangle", vib: 9 }); voz(150, .5, .1, .4, { f2: 70 }); golpe(.5, .07, .35, 700, { t: "lowpass" }); }),
    silbido: L(() => voz(2100, 0, .4, .13, { f2: 620, a: .03 })),
    clop: L(() => { mad(560, 0, .34); mad(430, .085, .3); mad(590, .2, .32); }),
    tumba: L(() => { mad(330, 0, .3); mad(250, .14, .24); tam(.24, .5); }),
    redoble: L((s = 1.1) => { let t = 0, i = 0; while (t < s) { golpe(t, .04, .12 + .34 * t / s, 1500 + (i % 2) * 260, { q: .8 }); voz(185, t, .035, .06 + .12 * t / s, { f2: 140 }); t += .036; i++; } }),
    platillo: L((v = 1) => { golpe(0, 1.1, .3 * v, 7200, { t: "highpass" }); golpe(0, .3, .22 * v, 4200); tam(0, .5 * v); }),
    chiste: L(() => { tam(0, .5); golpe(0, .05, .4, 1700); tam(.17, .5); golpe(.17, .05, .4, 1700); voz(95, .42, .16, .5, { f2: 50 }); golpe(.42, .7, .3, 7000, { t: "highpass" }); }),
    grillos: L(() => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) voz(4350 + k % 2 * 130, k * .5 + i * .05, .035, .26, { eco: .3 }); }),
    sello: L(() => { tam(0, .5); golpe(0, .06, .8, 900, { t: "lowpass" }); golpe(.005, .035, .6, 2300); mad(420, 0, .3); }),
    bolillero: L(() => { for (let i = 0; i < 7; i++) mad(700 + Math.random() * 500, i * .042, .16); mad(900, .33, .3); }),
    caja: L(() => { mad(900, 0, .3); cam(2093, .06, .15, .6); cam(2637, .13, .15, .8); for (let i = 0; i < 5; i++) voz(3100 + (i * 7 % 4) * 240, .16 + i * .05, .06, .06); }),
    fichas: L((n = 5, p = .06) => { for (let i = 0; i < n; i++) { const f = 2900 + (i * 7 % 5) * 190; voz(f, i * p, .06, .2); voz(f * 1.52, i * p, .035, .1); golpe(i * p, .012, .1, 4200); } }),
    corcho: L(() => { voz(260, 0, .07, .4, { f2: 900 }); golpe(0, .03, .4, 1500); }),
    tachan: L(() => { bro(392, 0, .12, .1); for (const f of [523, 659, 784]) bro(f, .16, .55, .08); golpe(.16, .8, .14, 6500, { t: "highpass" }); }),
    latido: L(() => { voz(68, 0, .13, .7, { f2: 42 }); voz(190, 0, .1, .4, { f2: 95, w: "triangle" }); voz(62, .2, .16, .55, { f2: 38 }); voz(165, .2, .11, .32, { f2: 85, w: "triangle" }); }),
    uuu: L(() => { for (const [f, x] of [[196, -8], [233, 5], [277, -3], [330, 9]]) voz(f, 0, .85, .075, { w: "sawtooth", det: x, a: .16, f2: f * 1.12, g: .5, lp: 620, bp: 1, q: 1.6, eco: .4 }); }),
    aplauso: L((s = 1.5) => { for (let i = 0; i < s * 46; i++) { const t = Math.random() ** .8 * s; golpe(t, .03, .85 * (1 - t / s * .75), 900 + Math.random() * 1500, { q: 1 }); } }),
    hoja: L(() => { golpe(0, .2, .3, 2600, { hz2: 5200, a: .07, q: .6 }); golpe(.17, .04, .28, 1300); }),
    misterio: L(() => { [659, 622, 494].forEach((f, i) => cam(f, i * .15, .14, .8)); voz(123, 0, .9, .14, { w: "triangle", a: .1, eco: .3 }); }),
    // palabras: un peldaño más arriba, una caída con silbido, una letra que se destapa y un "no" cortito
    peld: L((k = 1) => { const e = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], f = 330 * 2 ** (e[Math.min(9, Math.max(0, k - 1))] / 12); mad(f, 0, .3); mar(f * 2, .02, .2, .3); golpe(0, .03, .2, 900); }),
    caida: L(() => { voz(1500, .1, .62, .2, { f2: 190, vib: 9, eco: .15 }); voz(1504, .1, .62, .08, { w: "triangle", f2: 192, vib: 9 }); tam(.74, .75); golpe(.74, .16, .6, 500, { t: "lowpass" }); voz(240, .8, .2, .16, { f2: 420, w: "triangle" }); cam(1760, .98, .06, .3); cam(2093, 1.1, .05, .3); }),
    letra: L((r = 0, i = 0) => { const f = [523, 587, 659, 784, 880][i] || 523; if (r === 2) { mar(f, 0, .27); cam(f * 2, .02, .06, .4); } else if (r === 1) { mar(f * .75, 0, .2, .22); mad(f, 0, .12); } else { mad(330, 0, .32); golpe(0, .03, .4, 800, { q: .9 }); } }),
    nop: L(() => { for (const [f, t, d] of [[311, 0, .1], [247, .13, .16]]) { voz(f, t, d, .24, { w: "triangle", f2: f * .82 }); voz(f * 2, t, d * .8, .13, { w: "square", f2: f * 1.64, lp: 1500 }); golpe(t, .025, .3, 900); } }),
    tecla: L((i = 0) => { const f = [880, 988, 1109, 1175, 1319][Math.max(0, Math.min(4, i))]; voz(f, 0, .045, .13, { f2: f * .8 }); golpe(0, .016, .5, 2700, { q: 1.2 }); golpe(0, .03, .16, 700, { t: "lowpass" }); }),
    // El coro de Secuencia: cuatro voces, una por color. d: cuánto dura
    canta: L((i = 0, d = .4, v = 1) => { const f = [261.63, 329.63, 392, 523.25][i]; voz(f, 0, d, .26 * v, { w: "triangle", a: .02, eco: .18 }); voz(f * 2, 0, d * .8, .09 * v, { a: .03 }); voz(f * 3.01, .01, d * .5, .035 * v, { a: .02 }); }),
    desafina: L(() => { for (const [f, k] of [[277, 0], [294, .02], [207, .05]]) voz(f, k, .62, .2, { w: "sawtooth", f2: f * .72, a: .01, lp: 900 }); }),
    clac: L((i = 0, v = 1) => { mad(520 + i * 70, 0, .3 * v); golpe(0, .03, .4 * v, 1300, { q: .9 }); voz(200, 0, .05, .2 * v, { f2: 110 }); }),
    nota: L((i = 0, v = 1) => { const e = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], f = 523 * 2 ** (e[Math.min(10, Math.max(0, i))] / 12); mar(f, 0, .22 * v, .3); golpe(0, .014, .1 * v, 3000); }),
    acierta: L(() => { cam(1568, 0, .1, .35); cam(2093, .07, .12, .55); }),
    crac: L(() => { golpe(0, .03, .9, 2300, { q: 1.6 }); golpe(.035, .05, .7, 1200, { q: 1.2 }); mad(360, .02, .34); mad(250, .1, .22); }),
    bombilla: L(() => { voz(700, 0, .24, .1, { f2: 1750, a: .03 }); cam(1760, .26, .12, .5); cam(2349, .33, .1, .7); }),
    guarda: L(() => { for (let i = 0; i < 5; i++) { golpe(i * .045, .06, .4, 1900 + i * 240, { hz2: 900, q: .8 }); } mad(700, .4, .3); golpe(.4, .05, .7, 1500); voz(150, .41, .09, .36, { f2: 80 }); cam(1319, .46, .07, .5); }),
    noche: L(() => { voz(290, 0, .5, .13, { a: .22, f2: 560, w: "triangle", lp: 1400, eco: .8 }); voz(560, .45, 1.1, .16, { a: .12, f2: 340, g: 1.2, w: "triangle", lp: 1400, vib: 5, eco: .9 }); }),
    fes: L(k => { const f = JIN[k]; if (f) tonada(GUINO() ? cumple : f); }), // la música de cada festividad
    get TEMA() { return GUINO() ? CUMPLE : TEMA; }, tema: L(() => tonada(GUINO() ? cumple : tema)), // la melodía de Te Toca
    calla: () => { if (!ac || !ton || ac.currentTime >= hasta) return; for (const g of ton) { g.gain.setValueAtTime(1, ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .05); } hasta = 0; },
    alba: L(() => { [[0, 2300], [.12, 2700], [.24, 2500], [.62, 2850], [.73, 2450]].forEach(([t, f]) => voz(f, t, .08, .08, { f2: f * 1.3, eco: .4 })); [392, 523, 659].forEach((f, i) => cam(f, .15 + i * .16, .1, 1)); }),
  };

  // ---------- las tonadas de las festividades (festivos.js) ----------
  // toca una melodía: [nota, tiempos]; 0 es silencio. MI(60) es el do central
  const MI = n => 440 * 2 ** ((n - 69) / 12), toca = (M, b, f, at = 0) => { let t = at; for (const [n, d] of M) { if (n) f(MI(n), t, d * b); t += d * b; } return t; };
  const bajo = (at, v = .5) => { voz(98, at, .2, v, { f2: 52, g: .1 }); golpe(at, .04, v * .5, 300, { t: "lowpass" }); }, tapa = (at, v = .4) => { golpe(at, .05, v, 1900, { q: .8 }); golpe(at, .09, v * .5, 3600, { t: "highpass" }); voz(330, at, .04, v * .35, { f2: 210 }); }; // cajón
  const casc = (at, v = .08) => { golpe(at, .05, v, 7600, { t: "highpass" }); voz(5200, at, .05, v * .16); }; // cascabel
  const pum = at => { voz(900, at, .34, .06, { f2: 2300, a: .05 }); golpe(at + .36, .5, .32, 1500, { t: "lowpass", hz2: 200, eco: .25 }); for (let i = 0; i < 7; i++) golpe(at + .44 + i * .055, .03, .1, 4200 + i % 3 * 900, { t: "highpass" }); }; // cohete
  // ---------- la melodía de Te Toca ----------
  // "¡Te TO-ca!" y dos palmas. M es la melodía, b lo que dura cada tiempo y palmas en qué tiempos se aplaude: con eso bailan las mascotas (baila, en app.js)
  const TEMA = { b: .155, M: [[67, 1], [76, 2], [72, 2], [0, 3], [67, 1], [77, 2], [74, 2], [0, 3], [67, 1], [79, 2], [76, 2], [77, 1], [76, 1], [74, 1], [71, 1], [72, 4]], palmas: [5, 6, 13, 14, 27, 28], fuerte: [1, 9, 17, 25] };
  const palma = (at, v) => { [0, .011, .021].forEach((z, i) => golpe(at + z, .014, v * (.5 + i * .1), 1300 + i * 160, { q: 1.1 })); golpe(at + .03, .11, v, 1250, { q: .9, eco: .25 }); };
  const contra = (n, at, d, v) => { voz(MI(n), at, d, v, { w: "triangle" }); voz(MI(n) * 2, at, d * .6, v * .45); golpe(at, .012, v * .3, 900); };
  const rasga = (L, at) => L.forEach((n, i) => { voz(MI(n), at + i * .012, .14, .05, { w: "sawtooth", lp: MI(n) * 7, lp2: MI(n) * 1.6, eco: .12 }); voz(MI(n), at + i * .012, .11, .035, { w: "triangle" }); });
  const tema = () => { const b = TEMA.b;
    toca(TEMA.M, b, (f, t, d) => { mar(f, t, .24, .36); cam(f * 2, t, .035, .4); voz(f, t, Math.max(.16, d * .9), .07, { w: "triangle", a: .01 }); });
    [[48, 1], [55, 3], [48, 5], [43, 9], [50, 11], [43, 13], [48, 17], [52, 19], [53, 21], [55, 23], [48, 25]].forEach(([n, k]) => contra(n, k * b, .3, .26));
    [[2, 64], [4, 64], [10, 65], [12, 65], [18, 64]].forEach(([k, n]) => rasga(n === 64 ? [64, 67] : [65, 71], k * b)); TEMA.palmas.forEach(k => palma(k * b, .62)); TEMA.fuerte.forEach(k => bajo(k * b, .34)); };
  // 28 de febrero: un guiño al autor. Ese día cambia solo la música, nada de lo que se ve; si cae en Carnaval, el Carnaval se ve igual
  const GUINO = (d = new Date()) => d.getMonth() === 1 && d.getDate() === 28;
  const CUMPLE = { b: .29, M: [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2], [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 1], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]], palmas: [5, 5.5, 11, 11.5, 23, 23.5], fuerte: [3, 9, 13, 22] };
  const cumple = () => { const b = CUMPLE.b, C = [64, 67], G = [62, 67], G7 = [65, 71], F = [65, 69];
    toca(CUMPLE.M, b, (f, t, d) => { mar(f, t, .24, .36); cam(f * 2, t, .035, .4); voz(f, t, Math.max(.16, d * .9), .07, { w: "triangle", a: .01 }); });
    [[48, C, C], [43, G], [43, G7, G7], [48, C], [48, C, C], [53, F, F], [55, C, G7], [48]].forEach(([n, x, y], i) => { const t = (1 + i * 3) * b; contra(n, t, .34, .26); bajo(t, .34); if (x) rasga(x, t + b); if (y) rasga(y, t + 2 * b); });
    CUMPLE.palmas.forEach(k => palma(k * b, .62)); [60, 64, 67].forEach(n => cam(MI(n), 22 * b, .05, 1.1)); chis(22.3 * b, .05); };
  const JIN = {
    // "Auld Lang Syne", la canción de medianoche (tradicional)
    anio: () => { const b = .27; toca([[60, 1], [65, 1.5], [65, .5], [65, 1], [69, 1], [67, 1.5], [65, .5], [67, 1], [69, 1], [65, 1.5], [65, .5], [69, 1], [72, 1], [74, 3]], b, (f, t, d) => { cam(f, t, .13, Math.max(.5, d)); mar(f / 2, t, .13); }); pum(.1); pum(1.7); pum(3.3); chis(4.1, .1); },
    // "Jingle Bells" (1857), con cascabeles
    navidad: () => { const b = .21; toca([[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4]], b, (f, t, d) => { cam(f, t, .13, Math.max(.5, d)); mar(f / 2, t, .1); }); for (let i = 0; i < 20; i++) casc(i * b, i % 2 ? .05 : .1); [523, 659, 784, 1047].forEach((f, i) => cam(f * 2, 3.4 + i * .06, .05, 1.2)); },
    // un vals chiquito, con latidos
    valentin: () => { const b = .3; [0, .18, 3.6, 3.78].forEach((t, i) => bajo(t, i % 2 ? .3 : .45)); toca([[0, 1], [67, 1], [76, 2], [74, 1], [72, 2], [69, 1], [67, 2], [65, 1], [64, 1], [65, 1], [67, 1], [72, 3]], b, (f, t, d) => { cam(f, t, .12, Math.max(.6, d)); cam(f * 2, t + .02, .03, .8); }); [[48, 1], [53, 4], [55, 7], [48, 13]].forEach(([n, k]) => { mar(MI(n), k * b, .16); [4, 7].forEach((z, i) => mar(MI(n + 12 + z), (k + 1 + i) * b, .08)); }); },
    // Bach asusta y contesta una jarana con cajón
    halloween: () => { const org = (f, t, d) => [1, 2, .5].forEach((m, i) => voz(f * m, t, Math.max(.16, d), [.07, .04, .06][i], { w: "triangle", a: .012 })); toca([[81, .2], [79, .2], [81, 2.2], [0, .3], [79, .22], [77, .22], [76, .22], [74, .22], [73, .9], [74, 1.6]], .36, org); const u = 2.7; [0, .3, .45, .75, .9, 1.2, 1.35, 1.65].forEach((t, i) => i % 3 === 0 ? bajo(u + t, .4) : tapa(u + t, .32)); toca([[62, 1], [65, 1], [69, 1], [74, 1], [73, 1], [69, 1], [70, 1], [67, 1], [64, 1], [62, 3]], .15, (f, t) => { mar(f, t, .17, .3); mar(f * 2, t, .05, .2); }, u); },
    // marinera: guitarra, cajón y palmas (original)
    patrias: () => { const b = .165; for (let k = 0; k < 4; k++) { const t = k * 6 * b; bajo(t, .42); tapa(t + 2 * b, .3); tapa(t + 3 * b, .22); bajo(t + 4 * b, .34); tapa(t + 5 * b, .3); } toca([[67, 1], [72, 1], [76, 1], [79, 2], [76, 1], [77, 1], [76, 1], [74, 1], [71, 2], [67, 1], [65, 1], [67, 1], [71, 1], [74, 2], [77, 1], [76, 1], [74, 1], [71, 1], [72, 3]], b, (f, t) => { mar(f, t, .18, .35); mar(f * 1.25, t, .06, .25); voz(f * 2, t, .1, .03, { w: "triangle" }); }); },
    // brinquitos de conejo (original)
    pascua: () => { const b = .17; toca([[72, 1], [76, 1], [79, 1], [76, 1], [81, 1], [79, 1], [76, 2], [74, 1], [77, 1], [81, 1], [77, 1], [79, 1], [74, 1], [72, 2]], b, (f, t, d) => { mar(f, t, .2, .3); voz(f, t, .07, .07, { f2: f * 1.4, w: "triangle" }); if (d > 1) cam(f * 2, t, .05, .7); }); [0, 2, 4, 6, 8, 10, 12, 14].forEach((k, i) => mad(i % 2 ? 392 : 262, k * b, .16)); },
    // cajita de música (original)
    madre: () => { const b = .3; toca([[79, 1.5], [76, .5], [72, 1], [77, 1.5], [74, .5], [71, 1], [76, 1], [79, 1], [84, 1], [83, 1.5], [79, .5], [84, 2.5]], b, (f, t, d) => { cam(f, t, .12, Math.max(.8, d)); }); [[60, 0], [59, 3], [57, 6], [55, 9], [60, 11]].forEach(([n, k]) => [0, 7, 12].forEach((z, i) => cam(MI(n + z), (k + i * .5) * b, .05, 1))); },
    // "Es un muchacho excelente" (tradicional)
    padre: () => { const b = .145; toca([[60, 1], [64, 2], [64, 1], [64, 1], [62, 1], [64, 1], [65, 3], [64, 2], [64, 1], [62, 2], [62, 1], [62, 1], [60, 1], [62, 1], [64, 3], [60, 2]], b, (f, t, d) => { bro(f, t, Math.max(.14, d * .9), .09); mar(f, t, .13, .3); }); [1, 4, 7, 10, 13, 16, 19, 22].forEach((k, i) => i % 2 ? tapa(k * b, .16) : bajo(k * b, .34)); },
    // "Los tres Reyes" (1857)
    reyes: () => { const b = .2; toca([[71, 2], [69, 1], [67, 2], [64, 1], [66, 1], [67, 1], [66, 1], [64, 3], [71, 2], [69, 1], [67, 2], [64, 1], [66, 1], [67, 1], [66, 1], [64, 4]], b, (f, t, d) => { mar(f, t, .16, .4); cam(f * 2, t, .035, Math.max(.4, d)); }); for (let k = 0; k < 8; k++) { bajo(k * 3 * b, k % 2 ? .22 : .32); golpe(k * 3 * b + 2 * b, .04, .06, 6200, { t: "highpass" }); } },
    // comparsa con globazos (original)
    carnaval: () => { const b = .14; for (let k = 0; k < 6; k++) { bajo(k * 4 * b, .4); tapa(k * 4 * b + 2 * b, .26); tapa(k * 4 * b + 3 * b, .18); } toca([[72, 2], [76, 1], [79, 1], [81, 2], [79, 2], [77, 1], [79, 1], [77, 1], [76, 1], [74, 4], [74, 1], [76, 1], [77, 1], [71, 1], [72, 4]], b, (f, t, d) => { bro(f / 2, t, Math.max(.1, d * .8), .08); mar(f, t, .13, .25); }); [1.95, 3.45].forEach(t => { voz(1200, t - .3, .3, .05, { f2: 500, a: .03 }); golpe(t, .24, .3, 2400, { t: "lowpass", hz2: 400 }); [0, .07, .13].forEach((z, i) => voz(700 + i * 260, t + .08 + z, .05, .07, { f2: 1300 + i * 200 })); }); },
    // quena y tambor (original, en pentafónica)
    inti: () => { const q = (f, t, d) => { voz(f, t, Math.max(.24, d * 1.05), .15, { a: .05 }); voz(f * 2, t, Math.max(.2, d), .03, { a: .06 }); golpe(t, Math.max(.16, d * .7), .035, f * 2, { q: 3, a: .04 }); }; toca([[69, 1], [72, 1], [74, 1], [76, 3], [79, 1], [76, 1], [74, 1], [72, 2], [69, 1], [67, 1], [69, 4]], .23, q); [0, 3, 6, 9, 12, 15].forEach((k, i) => { bajo(k * .23, .5); if (i % 2) tapa(k * .23 + .34, .12); }); },
    // "Estrellita, ¿dónde estás?" (tradicional)
    nino: () => { const b = .23; toca([[72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2], [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2]], b, (f, t, d) => { cam(f, t, .11, Math.max(.6, d)); mar(f, t, .1, .25); }); [[48, 0], [52, 2], [53, 4], [48, 6], [50, 8], [48, 10], [55, 12], [48, 14]].forEach(([n, k]) => mar(MI(n + 12), k * b, .13)); },
    // "La primavera", de Vivaldi
    primavera: () => { const b = .36; toca([[72, .5], [76, .5], [76, .5], [76, .5], [74, .25], [72, .25], [79, 1.5], [79, .25], [77, .25], [76, .5], [76, .5], [76, .5], [74, .25], [72, .25], [79, 1.5], [79, .25], [77, .25], [76, .5], [77, .25], [79, .25], [77, .5], [76, .5], [74, .5], [72, 1.5]], b, (f, t, d) => { mar(f, t, .16, .3); voz(f, t, Math.max(.12, d), .05, { w: "triangle", a: .02 }); cam(f * 2, t, .025, .4); }); [[.9, 2700], [1.02, 3100], [3.1, 2900], [3.2, 2500], [3.3, 3200]].forEach(([t, f]) => voz(f, t, .07, .045, { f2: f * 1.3 })); },
    // las chiquitas: un guiño corto
    lima: () => { const b = .2; toca([[67, 1], [72, 1], [76, 1], [79, 2], [77, 1], [76, 1], [74, 1], [71, 1], [72, 3]], b, (f, t) => { mar(f, t, .18, .35); mar(f * 1.25, t, .05, .25); }); [0, 3, 6, 9].forEach(k => { bajo(k * b, .34); tapa((k + 1) * b, .16); tapa((k + 2) * b, .16); }); },
    pisco: () => { cam(2093, 0, .12, 1.2); cam(2637, .03, .08, 1.2); toca([[72, 1], [76, 1], [79, 1], [84, 3]], .14, (f, t) => mar(f, t, .18, .35), .3); bajo(.3, .3); tapa(.58, .2); },
    ceviche: () => { golpe(0, .26, .26, 2600, { t: "lowpass", hz2: 500 }); [0, .08, .17].forEach((t, i) => voz(500 + i * 220, t + .06, .06, .09, { f2: 1000 + i * 260 })); toca([[67, 1], [72, 1], [74, 1], [76, 1], [72, 1], [79, 3]], .14, (f, t) => mar(f, t, .18, .35), .4); [.4, .82].forEach(t => bajo(t, .3)); tapa(.61, .2); tapa(1.03, .2); }
  };

  // ---------- confeti ----------
  const cv = document.createElement("canvas"); cv.id = "fiesta"; cv.setAttribute("aria-hidden", "true"); cv.hidden = true; document.body.append(cv);
  const quieto = window.matchMedia("(prefers-reduced-motion:reduce)"), DIB = cols.flatMap(c => ["yay", "wink", "side"].map(f => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(T(c, f).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="144"')); return { c, i }; }));
  let EXT = null; const figuras = L => { EXT = L && L.map(([m, c]) => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(m); return { c, i, x: 1 }; }); }; // el día de una fiesta, sus figuras se mezclan con las T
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
    if (quieto.matches || document.hidden) return; const b = (getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255]).slice(0, 3).map(Number), y = lum("#" + b.map(v => v.toString(16).padStart(2, "0")).join("")), d = (EXT ? [...DIB, ...EXT, ...EXT, ...EXT] : DIB).filter(q => { const x = lum(q.c); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) > 1.3; }), nu = !F, m = Math.min(1.5, Math.max(.85, innerWidth * innerHeight / 300000));
    F = { p: F && !F.fin ? F.p : [], d, t: 0, a: 1, z: Math.min(2, devicePixelRatio || 1), ini: performance.now(), cola: p < 1 ? [[0, 18 * m * p * 1.6 | 0, -1], [0, 18 * m * p * 1.6 | 0, 1], [.25, 22 * m * p | 0, 0]] : [[0, 26 * m | 0, -1], [0, 26 * m | 0, 1], [.35, 26 * m | 0, 0], [.75, 16 * m | 0, -1], [.75, 16 * m | 0, 1], [1.5, 24 * m | 0, 0]] };
    cv.hidden = false; if (nu) requestAnimationFrame(cuadro);
  };
  // al pasar a otra pantalla el confeti se despide solo
  const corta = () => { if (F && performance.now() - F.ini > 350) F.fin = 1; };
  const gana = (p = 1) => { SND.win(p); if (p >= 1) SND.en(1150, "aplauso", 1.7); if (on()) SND.pop(); fiesta(p); buzz(p < 1 ? [50, 40, 110] : [80, 60, 80, 60, 220]); };
  return { SND, wake, gana, fiesta, corta, arma, figuras, estado: () => F && { n: F.p.length, t: F.t } };
};

// Más reglas de los juegos de Te Toca. El mismo archivo manda en el celular y en el servidor de las salas, y cada juego cumple lo mismo que los de motores.js
(() => {
  const M0 = typeof module !== "undefined" ? require("./motores") : MO, { base, dos, mez, uno, quita, sig, ev, suerte, llana, SOP } = M0.U;

  /* ================= Carreras ================= */
  // Lo común de los juegos de uno que en las salas se corren: el mismo tablero para todos, cada quien en el suyo. Cuando llega el primero, a los demás les quedan 3 minutos
  // Cada juego pone: van(g, i), cuánto lleva; tot(g), cuánto es todo; y llama a llega(g, id, T) al terminar. j[i]: ok terminó, ya no sigue, ms en cuánto, e errores
  const COLA = 180000, HELA = 10000, carrera = { ...base, min: 2, max: 12, vivos: g => g.orden, quien: () => [], largo: () => true, clave: g => `${g.m}${g.kr || 0}`, auto: g => g.fin || g.m === "solo" ? 0 : g.lim, tic(g) { this.cierra(g); ev(g, "tiempo", null); },
    corre(g, min) { g.lim = min * 60000; g.ms = 0; g.kr = 0; g.pri = null; }, acabo: (g, i) => { const j = g.j[i]; return !j || j.ok || j.ya; },
    cierra(g) { const V = i => g.j[i].ok ? 1e12 - g.j[i].ms : this.van(g, i), m = g.orden.length ? Math.max(...g.orden.map(V)) : 0; g.fin = { g: m > 0 ? g.orden.filter(i => V(i) === m) : [] }; g.turno = null; },
    llega(g, id, T) { const j = g.j[id]; j.ok = true; j.ms = T; g.ev.llega = 1; if (g.m === "solo" || g.orden.every(q => this.acabo(g, q))) return this.cierra(g); if (!g.pri) { g.pri = id; const pas = T - g.ms; g.ms = T; g.kr++; g.lim = Math.max(1000, Math.min(g.lim - pas, COLA)); g.ev.pri = 1; } },
    deja(g, id) { g.j[id].ya = true; ev(g, "rinde", id); if (g.m === "solo" || g.orden.every(q => this.acabo(g, q))) this.cierra(g); },
    solo() {}, salir(g, id) { g.orden = quita(g.orden, id); delete g.j[id]; ev(g, "sale", id); if (g.orden.length && g.orden.every(i => this.acabo(g, i))) this.cierra(g); },
    res(g) { return Object.fromEntries(g.orden.map(i => [i, { q: this.van(g, i), e: g.j[i].e || 0, ok: g.j[i].ok, fn: this.acabo(g, i), ms: g.j[i].ms }])); }
  };

  /* ================= Puntos y cajas ================= */
  // Las rayas van en una sola lista: primero las echadas, fila por fila, y después las paradas. Cada caja conoce sus cuatro lados y cada raya, sus cajas
  const cj = (() => {
    const TAM = [null, [3, 3], [5, 5], [5, 7]], G = {}, geo = tm => G[tm] = G[tm] || (() => {
      const [c, f] = TAM[tm], nh = (f + 1) * c, n = nh + f * (c + 1), lad = [], cel = Array.from({ length: n }, () => []);
      for (let y = 0; y < f; y++) for (let x = 0; x < c; x++) { const v = nh + y * (c + 1) + x, L = [y * c + x, (y + 1) * c + x, v, v + 1]; lad.push(L); L.forEach(i => cel[i].push(y * c + x)); }
      return { c, f, nh, n, lad, cel };
    })();
    const faltan = (Z, l, b) => Z.lad[b].filter(i => l[i] == null), cierra = (Z, l, i) => Z.cel[i].filter(b => Z.lad[b].every(k => k === i || l[k] != null)); // las cajas que se completan con esa raya
    const seg = (Z, l) => { const r = []; for (let i = 0; i < Z.n; i++) if (l[i] == null && Z.cel[i].every(b => faltan(Z, l, b).length > 2)) r.push(i); return r; }; // las que no le regalan nada al siguiente
    const traga = (Z, l) => { l = l.slice(); let n = 0, k; do { k = 0; for (let b = 0; b < Z.lad.length; b++) { const F = faltan(Z, l, b); if (F.length === 1) { n += cierra(Z, l, F[0]).length; l[F[0]] = 9; k = 1; } } } while (k); return [n, l]; }; // todo lo que se puede cerrar de corrido
    // Con pocas rayas por poner se calcula la partida entera: cuántas cajas de ventaja saca quien juega
    const exacto = (Z, l) => {
      const R = []; for (let i = 0; i < Z.n; i++) if (l[i] == null) R.push(i); const P = new Map(R.map((i, k) => [i, 1 << k])), C = R.map(i => Z.cel[i].map(b => Z.lad[b].reduce((m, k) => k !== i && P.has(k) ? m | P.get(k) : m, 0))), V = new Map([[0, 0]]);
      const val = m => { if (V.has(m)) return V.get(m); let z = -99; for (let k = 0; k < R.length; k++) if (m >> k & 1) z = Math.max(z, uso(m, k)); V.set(m, z); return z; }, uso = (m, k) => { let n = 0; for (const q of C[k]) if (!(q & m)) n++; const r = val(m & ~(1 << k)); return n ? n + r : -r; };
      return R.map((i, k) => [i, uso((1 << R.length) - 1, k)]);
    };
    // Las cadenas: cajas a las que les faltan dos rayas, una pegada a la otra. Abrir una es regalarla entera
    const cadenas = (Z, l) => { const r = [], ya = new Set(); for (let i = 0; i < Z.n; i++) { if (l[i] != null || ya.has(i)) continue; const m = l.slice(); m[i] = 9; const [n, f] = traga(Z, m); if (!n) continue; const L = []; for (let k = 0; k < Z.n; k++) if (l[k] == null && f[k] != null) { L.push(k); ya.add(k); } r.push({ n, L }); } return r.sort((a, b) => a.n - b.n); };
    return { TAM, geo, faltan, cierra, seg, traga, exacto, cadenas };
  })();
  const cajas = { ...dos, max: 4, cfg: { tm: 2 }, ops: { tm: [1, 2, 3] },
    crear(ids, cfg, az) { const tm = cj.TAM[cfg && cfg.tm] ? cfg.tm : 2, Z = cj.geo(tm), g = { orden: [...ids], k: Object.fromEntries(ids.map((i, q) => [i, q])), tm, l: Array(Z.n).fill(null), b: Array(Z.c * Z.f).fill(null), turno: uno(ids, az), ult: null, fin: null }; ev(g, "abre", g.turno); return g; },
    lleva: (g, id) => g.b.filter(k => k === g.k[id]).length,
    cierra(g) { const N = g.orden.map(i => this.lleva(g, i)), m = Math.max(...N), w = g.orden.filter((_, q) => N[q] === m); g.fin = { g: w.length === g.orden.length ? [] : w, k: "lleno" }; g.turno = null; },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return g.orden.length > 2 ? "mal" : this.rinde(g, id); if (g.turno !== id) return "noturno"; const Z = cj.geo(g.tm), i = x.i; if (x.a !== "raya" || !Number.isInteger(i) || i < 0 || i >= Z.n) return "mal"; if (g.l[i] != null) return "yaraya";
      const c = cj.cierra(Z, g.l, i); g.l = [...g.l]; g.l[i] = g.k[id]; g.ult = i; if (c.length) { g.b = [...g.b]; for (const b of c) g.b[b] = g.k[id]; } ev(g, "raya", id, { i, c }); if (g.b.every(b => b != null)) this.cierra(g); else if (!c.length) g.turno = sig(g.orden, id);
    },
    piensa(g, niv, az) {
      const Z = cj.geo(g.tm), l = g.l, lib = l.flatMap((v, i) => v == null ? [i] : []), az1 = L => L[az(L.length)], ya = lib.filter(i => cj.cierra(Z, l, i).length), S = cj.seg(Z, l);
      if (niv < 2) return ya.length && az(10) < 7 ? az1(ya) : az(10) < 6 && S.length ? az1(S) : az1(lib);
      if (niv > 2 && g.orden.length === 2 && lib.length <= 14) { const E = cj.exacto(Z, l), m = Math.max(...E.map(q => q[1])); return az1(E.filter(q => q[1] === m).map(q => q[0])); }
      if (ya.length) {
        if (niv > 2 && g.orden.length === 2 && !S.length) { // dejar las dos últimas cajas de una cadena obliga al otro a abrir la siguiente: conviene si lo que queda es largo
          const [n, f] = cj.traga(Z, l), C = cj.cadenas(Z, f), a = Z.lad.findIndex((_, b) => cj.faltan(Z, l, b).length === 1); if (n === 2 && C.length && C.every(c => c.n > 2) && C.reduce((s, c) => s + c.n - 4, 4) > 2) { const m = cj.faltan(Z, l, a)[0], b = Z.cel[m].find(q => q !== a), F = b == null ? [] : cj.faltan(Z, l, b).filter(q => q !== m); if (F.length === 1 && !cj.cierra(Z, l, F[0]).length) return F[0]; }
        } return az1(ya);
      }
      if (S.length) return az1(S); const C = cj.cadenas(Z, l), c = C[0]; if (niv > 2 && c.n === 2) { const m = c.L.find(i => Z.cel[i].length > 1 && Z.cel[i].every(b => cj.faltan(Z, l, b).length === 2 && cj.faltan(Z, l, b).every(k => c.L.includes(k)))); if (m != null) return m; } return az1(c.L); // la cadena más corta; si es de dos, por el medio, para que no la pueda dejar servida
    },
    solo(g, id, az, niv = 2) { return this.mover(g, id, { a: "raya", i: this.piensa(g, niv, az) }); },
    salir(g, id) { const t = g.turno === id; if (g.orden.length < 3) return dos.salir(g, id); if (t) g.turno = sig(g.orden, id); g.orden = quita(g.orden, id); ev(g, "sale", id); }, // sus cajas se quedan pintadas, pero ya no cuentan
    ver(g) { const { c, f, nh } = cj.geo(g.tm); return { ...g, cu: Object.fromEntries(g.orden.map(i => [i, this.lleva(g, i)])), c, f, nh }; }
  };

  /* ================= ¡Al agua! ================= */
  // Una palabra escondida que se adivina letra por letra. Cada quien cuelga de sus globos sobre una piscina: cada error revienta uno, y con el último cae
  const ABC = [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"], ag = {
    GLO: 6, llano: t => llana(t).toUpperCase(), // sin tildes, con su Ñ
    lista: [], // [palabra, tema]: las de la Sopa de letras, que ya están revisadas
    limpia: t => String(t).replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim(),
    vale(t) { const w = ag.llano(t); if (t.length > 26) return "aglarga"; if (!/^[A-ZÑ ]+$/.test(w)) return "agletras"; if (w.split(" ").some(p => p.length > 13)) return "aglarga"; return new Set(w.replace(/ /g, "")).size < 3 ? "agcorta" : ""; }, // cada palabra tiene que entrar en un renglón
    saca(az, no) { const T = Object.values(SOP.T), n = T.reduce((a, t) => a + t[1].split(" ").length, 0); for (let q = 0; ; q++) { let k = az(n); for (const [p, l] of T) { const W = l.split(" "); if (k < W.length) { const w = W[k]; if (w.length > 4 && w.length < 13 && (q > 60 || !(no || []).includes(w))) return [w, p]; break; } k -= W.length; } } }
  };
  const agua = { ...base, min: 2, max: 5, tapado: 1, cfg: { m: "sala", v: 1 }, ops: { v: [1, 2] },
    crear(ids, cfg, az, da) {
      const m = cfg && cfg.m || "sala", g = { m, orden: [...ids], ro: 0, tot: m === "solo" ? 1 : ids.length * (cfg && cfg.v || 1), fila: [...ids], pts: Object.fromEntries(ids.map(i => [i, 0])), ya: [], fin: null, turno: null }; if (m !== "solo") { const q = az(ids.length); g.fila = [...ids.slice(q), ...ids.slice(0, q)]; }
      this.ronda(g, az, da); return g;
    },
    tapa: g => g.fase === "pone", // mientras alguien escribe la palabra, los demás no miran
    adi: g => g.orden.filter(i => i !== g.pon), glo: g => g.m !== "pasa" ? ag.GLO : [0, 6, 4][g.orden.length - 1] || 3,
    ronda(g, az, da) {
      g.ro++; g.pon = g.m === "solo" ? null : g.fila[(g.ro - 1) % g.fila.length]; g.w = g.pi = null; g.le = []; g.pri = null; g.j = {}; const G = this.glo(g); for (const i of this.adi(g)) g.j[i] = { l: [], e: 0, ok: false, ya: false }; g.G = G;
      if (g.m === "solo") { [g.w, g.pi] = da || ag.saca(az); g.fase = "juega"; g.turno = g.orden[0]; } else { g.fase = "pone"; g.turno = g.pon; } ev(g, "ronda", g.pon, { ro: g.ro });
    },
    letras: (g, i) => g.m === "pasa" ? g.le : g.j[i].l, tapadas: (g, L) => [...ag.llano(g.w)].filter(c => c !== " " && !L.includes(c)).length,
    quien: g => g.fin ? [] : g.fase === "pone" ? [g.pon] : g.fase === "juega" && g.m !== "sala" ? [g.turno] : [], vivos: g => g.orden, clave: g => `${g.ro}${g.fase}${g.m === "pasa" ? g.ev.n : ""}`,
    auto: g => g.fin ? 0 : g.fase === "res" ? g.m === "solo" ? 0 : g.m === "pasa" ? 0 : 8000 : g.m === "sala" ? g.fase === "pone" ? 45000 : 90000 : 0, largo: g => g.fase === "juega",
    tic(g, az) { if (g.fase === "pone") this.app(g, az); else if (g.fase === "juega") this.cierra(g, 1); else this.sigue(g, az); },
    app(g, az) { const [w, p] = ag.saca(az, g.ya); return this.pone(g, w, p, 1); },
    pone(g, w, p, app) { g.w = w; g.pi = p || ""; g.ya.push(w); g.fase = "juega"; g.turno = g.m === "pasa" ? sig(g.orden, g.pon) : null; ev(g, "pone", g.pon, { app: app ? 1 : 0 }); },
    // Se acaba la ronda: un punto por sacarla y otro por ser el primero. Quien puso la palabra gana uno por cada T que cayó al agua
    cierra(g, tarde) {
      const A = this.adi(g).filter(i => g.j[i]), gan = {}; if (g.m !== "solo") { for (const i of A) if (g.j[i].ok) gan[i] = g.m === "sala" && g.pri === i ? 2 : 1; const c = A.filter(i => g.j[i].e >= g.G).length; if (g.orden.includes(g.pon) && c && !(g.m === "pasa" && A.some(i => g.j[i].ok))) gan[g.pon] = g.m === "pasa" ? 1 : c; for (const i in gan) g.pts[i] += gan[i]; }
      g.gan = gan; g.fase = "res"; g.turno = null; g.ev.res = 1; if (tarde) { ev(g, "tiempo", null); g.ev.res = 1; } if (g.m === "solo") g.fin = { g: A.filter(i => g.j[i].ok), k: "" };
    },
    sigue(g, az) { if (g.ro >= g.tot || g.orden.length < 2) { const m = Math.max(...g.orden.map(i => g.pts[i])), w = g.orden.filter(i => g.pts[i] === m); g.fin = { g: w.length === g.orden.length ? [] : w, k: "" }; g.turno = null; return void ev(g, "acaba", null); } this.ronda(g, az); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (x.a === "seguir") return g.fase !== "res" ? "tarde" : void this.sigue(g, az);
      if (x.a === "pone") { if (g.fase !== "pone" || g.pon !== id) return "noturno"; if (x.app) return void this.app(g, az); if (typeof x.w !== "string" || typeof x.p !== "string" || x.w.length > 60 || x.p.length > 60) return "mal"; const w = ag.limpia(x.w), p = ag.limpia(x.p).slice(0, 40), e = ag.vale(w); if (e) return e; if (p && ag.llano(p).split(/[^A-ZÑ]+/).some(q => q.length > 2 && ag.llano(w).split(" ").includes(q))) return "agdelata"; return void this.pone(g, w, p); }
      if (x.a === "listo") { const j = g.j[id]; if (g.fase !== "juega" || g.m === "pasa" || !j || j.ya) return "tarde"; j.ya = true; ev(g, "deja", id); if (g.m === "solo" || this.adi(g).every(i => !g.j[i] || g.j[i].ya)) this.cierra(g); return; }
      if (x.a !== "letra" || !ABC.includes(x.l)) return "mal"; if (g.fase !== "juega") return "tarde"; if (g.m !== "sala" && g.turno !== id) return "noturno"; const j = g.j[id]; if (!j) return "tupones"; if (j.ya) return "yalisto";
      const L = this.letras(g, id); if (L.includes(x.l)) return "yaletra"; L.push(x.l); const n = [...ag.llano(g.w)].filter(c => c === x.l).length, bien = n > 0; if (!bien) { j.e++; if (j.e >= g.G) j.ya = true; } else if (!this.tapadas(g, L)) { j.ok = j.ya = true; if (!g.pri) g.pri = id; }
      ev(g, "letra", id, { l: x.l, hay: n, ...(j.ok ? { ok: 1, pri: g.pri === id ? 1 : 0 } : j.ya ? { cae: 1 } : {}) });
      if (g.m === "pasa") { if (j.ok || !this.adi(g).some(i => !g.j[i].ya)) this.cierra(g); else if (!bien) g.turno = sig(g.orden, id, i => i !== g.pon && !g.j[i].ya); } else if (this.adi(g).every(i => !g.j[i] || g.j[i].ya)) this.cierra(g);
    },
    solo(g, id, az) { if (g.fase === "pone") return this.app(g, az); if (g.fase !== "juega") return "tarde"; const L = this.letras(g, id), F = [..."EAOSRNIDLCTUMPBGVYQHFZJXÑKW"].filter(l => !L.includes(l)); return this.mover(g, id, { a: "letra", l: F[az(Math.min(3, F.length))] }, az); },
    salir(g, id, az) {
      const p = g.pon === id, t = g.turno === id; if (g.fase === "juega" && g.m === "pasa" && t) g.turno = sig(g.orden, id, i => i !== g.pon && g.j[i] && !g.j[i].ya); g.orden = quita(g.orden, id); g.fila = quita(g.fila, id); delete g.j[id]; if (g.m !== "solo") { g.tot = Math.max(g.ro, g.tot - 1); } ev(g, "sale", id);
      if (g.orden.length < 2 && g.m !== "solo") { g.fin = { g: [...g.orden], k: "sale" }; g.turno = null; return; } if (g.fase === "pone" && p) { g.ro--; return this.ronda(g, az); } if (g.fase === "juega" && this.adi(g).every(i => !g.j[i] || g.j[i].ya)) this.cierra(g);
    },
    ver(g, id) { // de los demás se ven los globos, nunca las letras
      const ve = g.fase === "res" || g.fin || id === g.pon, W = g.w ? [...g.w] : [], N = g.w ? [...ag.llano(g.w)] : [], y = g.j[id], L = g.fase === "pone" ? [] : g.m === "pasa" ? g.le : y ? y.l : [], e = g.ev, aj = g.m === "sala" && e.k === "letra" && e.id !== id && !g.fin && id !== g.pon;
      return { m: g.m, orden: g.orden, ro: g.ro, tot: g.tot, fase: g.fase, pon: g.pon, turno: g.turno, G: g.G, pi: g.fase === "pone" ? null : g.pi, pts: g.pts, gan: g.fase === "res" || g.fin ? g.gan || {} : null, fin: g.fin, pri: g.pri, ev: aj ? { ...e, l: undefined } : e,
        w: N.map((c, i) => c === " " ? " " : ve || L.includes(c) ? W[i].toUpperCase() : null), si: N.map(c => c === " " || L.includes(c)), le: L.map(l => [l, N.includes(l) ? 1 : 0]), yo: y ? { e: y.e, ok: y.ok, ya: y.ya } : null, r: Object.fromEntries(this.adi(g).filter(i => g.j[i]).map(i => [i, { e: g.j[i].e, ok: g.j[i].ok, ya: g.j[i].ya }])) };
    }
  };

  /* ================= Buscaminas ================= */
  const bm = (() => {
    const NIV = [null, [8, 10, 10], [9, 12, 19], [10, 14, 30]], CAZ = [null, [7, 9, 13], [8, 11, 21], [9, 13, 31]], V = {}; // columnas, filas y minas. En la caza son impares, para que entre dos no haya empate
    const vec = (c, f) => V[c + "," + f] = V[c + "," + f] || Array.from({ length: c * f }, (_, i) => { const y = i / c | 0, x = i % c, r = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && y + a >= 0 && y + a < f && x + b >= 0 && x + b < c) r.push(i + a * c + b); return r; });
    const num = (t, E, i) => E[i].reduce((n, k) => n + (t[k] === "1" ? 1 : 0), 0), zona = (t, E, v, i) => { const L = [[i, 0]], S = new Set([i]); for (let q = 0; q < L.length; q++) { const [k, d] = L[q]; if (!num(t, E, k)) for (const z of E[k]) if (!S.has(z) && v[z] !== 1) { S.add(z); L.push([z, d + 1]); } } return L; }; // lo que se abre de un toque, y a qué distancia
    // Se resuelve solo pensando: con cada número, con cada par de números y con las minas que faltan. Si el tablero pide adivinar, no sirve
    const razona = (E, sab, tot) => { // sab: número de cada casilla abierta, -1 si está tapada, -2 si ya se sabe que es mina
      const R = [], lib = new Set(), min = new Set(); let tap = 0, q = tot; for (let i = 0; i < E.length; i++) { if (sab[i] === -1) tap++; if (sab[i] === -2) q--; if (sab[i] > 0) { const U = E[i].filter(k => sab[k] === -1); if (U.length) R.push([U, sab[i] - E[i].filter(k => sab[k] === -2).length]); } }
      const mira = (U, m) => { if (!U.length) return; if (!m) U.forEach(k => lib.add(k)); else if (m === U.length) U.forEach(k => min.add(k)); }; for (const [U, m] of R) mira(U, m); if (lib.size || min.size) return { lib, min };
      for (const [A, a] of R) for (const [B, b] of R) if (A !== B && A.some(k => B.includes(k))) { const x = B.filter(k => !A.includes(k)), y = A.filter(k => !B.includes(k)); if (b - a === x.length && x.length) { mira(x, x.length); mira(y, 0); } } if (lib.size || min.size) return { lib, min };
      if (tap && (!q || q === tap)) for (let i = 0; i < E.length; i++) if (sab[i] === -1) (q ? min : lib).add(i); return { lib, min };
    };
    const sale = (t, E, i0, tot) => { const sab = Array(E.length).fill(-1), abre = i => { for (const [k] of zona(t, E, sab.map(v => v >= 0 ? 1 : 0), i)) sab[k] = num(t, E, k); }; abre(i0); for (; ;) { if (sab.filter(v => v >= 0).length === E.length - tot) return true; const { lib, min } = razona(E, sab, tot); if (!lib.size && !min.size) return false; lib.forEach(k => sab[k] < 0 && abre(k)); min.forEach(k => sab[k] = -2); } };
    const pon = (n, tot, no, az) => { const L = mez(Array.from({ length: n }, (_, i) => i).filter(i => !no.includes(i)), az).slice(0, tot), S = new Set(L); return Array.from({ length: n }, (_, i) => S.has(i) ? "1" : "0").join(""); };
    const arma = (c, f, tot, i0, az, k = 3) => { const E = vec(c, f), no = [i0, ...E[i0]], v = Array(c * f).fill(0), B = []; for (let q = 1; B.length < k; q++) { const t = pon(c * f, tot, no, az); if (sale(t, E, i0, tot)) B.push({ t, tot, z: zona(t, E, v, i0).length }); if (q % 500 === 0 && !B.length) tot--; if (q > 2500 && B.length) break; } return B.sort((a, b) => a.z - b.z)[0]; }; // de varios tableros, el que abre menos de entrada: así queda más por pensar
    // el primer toque abre siempre un claro
    return { NIV, CAZ, vec, num, zona, razona, sale, pon, arma };
  })();
  // Tres modos: solo; carrera en sala, donde una mina congela 10 segundos; y la caza, con un celular, donde las minas se buscan por turnos
  // Casillas: 0 tapada, 1 abierta, 2 con bandera, 3 mina encontrada en la caza, 4 mina pisada en la carrera
  const minas = { ...carrera, cfg: { m: "sala", nv: 1, tm: 2 }, ops: { nv: [1, 2, 3], tm: [1, 2, 3] }, abierto: true,
    crear(ids, cfg, az) {
      const m = cfg && cfg.m || "sala", [c, f, tot] = m === "caza" ? bm.CAZ[cfg.tm || 2] : bm.NIV[cfg && cfg.nv || 1], g = { m, nv: m === "caza" ? 0 : cfg && cfg.nv || 1, c, f, tot, orden: [...ids], t: null, turno: null, fin: null, ult: null }, v0 = Array(c * f).fill(0);
      if (m === "caza") { g.t = bm.pon(c * f, tot, [], az); g.v = v0; g.k = Object.fromEntries(ids.map((i, q) => [i, q])); g.q = {}; g.turno = uno(ids, az); ev(g, "abre0", g.turno); return g; }
      g.j = Object.fromEntries(ids.map(i => [i, { v: v0, e: 0, h: 0, ok: false, ya: false, ms: 0 }])); this.corre(g, [0, 8, 12, 18][g.nv]); if (m === "solo") g.turno = ids[0]; ev(g, "abre0", null);
      if (m === "sala") { const i0 = (f >> 1) * c + (c >> 1), a = bm.arma(c, f, tot, i0, az, 16); g.t = a.t; g.tot = a.tot; const v = v0.slice(); for (const [k] of bm.zona(g.t, bm.vec(c, f), v, i0)) v[k] = 1; ids.forEach(i => g.j[i].v = v); g.ini = v.filter(q => q === 1).length; } return g; // en la carrera todos salen con el mismo claro abierto
    },
    vivos: g => g.orden, quien: g => g.m === "caza" && !g.fin && g.turno ? [g.turno] : [], clave: g => g.m === "caza" ? String(g.ev.n) : `${g.m}${g.kr || 0}`, auto: g => g.m !== "sala" || g.fin ? 0 : g.lim, largo: g => g.m !== "caza",
    lleva: (g, i) => Object.values(g.q).filter(k => k === g.k[i]).length, limpias: v => v.reduce((n, q) => n + (q === 1 ? 1 : 0), 0), van(g, i) { return this.limpias(g.j[i].v) - (g.ini || 0); }, tot: g => g.v0 || g.c * g.f - g.tot - (g.ini || 0),
    abre(g, v, L) { const E = bm.vec(g.c, g.f), r = [], S = new Set(); for (const i of L) for (const [k, d] of bm.zona(g.t, E, v, i)) if (!S.has(k) && v[k] !== 1 && v[k] !== 2) { S.add(k); r.push([k, d]); } v = v.slice(); for (const [k] of r) v[k] = 1; return [v, r]; },
    mover(g, id, x, az, tr = 0) {
      if (g.fin) return "tarde"; if (g.m === "caza") return this.caza(g, id, x); const j = g.j[id], i = x.i, E = bm.vec(g.c, g.f), T = g.ms + tr; if (!j) return "miras"; if (this.acabo(g, id)) return "yalisto"; if (x.a === "listo") return this.deja(g, id); if (!Number.isInteger(i) || i < 0 || i >= g.c * g.f) return "mal"; if (g.m === "sala" && T < j.h) return "helado";
      if (x.a === "marca") { if (j.v[i] === 1 || j.v[i] === 4) return "yaabierta"; j.v = j.v.slice(); j.v[i] = j.v[i] ? 0 : 2; return void ev(g, "marca", id, { i, on: j.v[i] ? 1 : 0 }); }
      if (x.a !== "abre") return "mal"; if (j.v[i] === 2) return "conbandera"; if (j.v[i] === 4) return "yaabierta"; let A = [i];
      if (j.v[i] === 1) { const n = bm.num(g.t, E, i), B = E[i].filter(k => j.v[k] === 2 || j.v[k] === 4); A = E[i].filter(k => !j.v[k]); if (!n || !A.length) return "yaabierta"; if (B.length !== n) return "faltanban"; } // tocar un número con sus banderas puestas abre lo que queda alrededor
      if (!g.t) { const a = bm.arma(g.c, g.f, g.tot, i, az); g.t = a.t; g.tot = a.tot; }
      const M = A.filter(k => g.t[k] === "1"); if (M.length) { j.e++; if (g.m === "sala") { j.v = j.v.slice(); j.v[M[0]] = 4; j.h = T + HELA; return void ev(g, "boom", id, { i: M[0] }); } j.ya = true; ev(g, "boom", id, { i: M[0] }); this.cierra(g); return; }
      const [v, L] = this.abre(g, j.v, A); j.v = v; g.ult = i; ev(g, "abre", id, { i, L }); if (this.limpias(v) === g.c * g.f - g.tot) this.llega(g, id, T);
    },
    caza(g, id, x) { // quien encuentra una mina se la queda y juega otra vez
      const i = x.i; if (x.a === "rendir") return g.orden.length > 2 ? "mal" : dos.rinde(g, id); if (g.turno !== id) return "noturno"; if (x.a !== "abre" || !Number.isInteger(i) || i < 0 || i >= g.v.length) return "mal"; if (g.v[i]) return "yaabierta"; g.ult = i;
      if (g.t[i] === "1") { g.v = g.v.slice(); g.v[i] = 3; g.q = { ...g.q, [i]: g.k[id] }; ev(g, "mina", id, { i }); const N = g.orden.map(k => this.lleva(g, k)).sort((a, b) => b - a), q = g.tot - Object.keys(g.q).length; if (!q || N[0] - (N[1] || 0) > q) { const w = g.orden.filter(k => this.lleva(g, k) === N[0]); g.fin = { g: w.length === g.orden.length ? [] : w, k: q ? "ventaja" : "todas" }; g.turno = null; } return; }
      const [v, L] = this.abre(g, g.v, [i]); g.v = v; ev(g, "abre", id, { i, L }); g.turno = sig(g.orden, id);
    },
    solo(g, id, az) { if (g.m !== "caza") return; const E = bm.vec(g.c, g.f), sab = g.v.map((v, i) => v === 1 ? bm.num(g.t, E, i) : v === 3 ? -2 : -1), { lib, min } = bm.razona(E, sab, g.tot), T = sab.flatMap((v, i) => v === -1 ? [i] : []), M = min.size ? [...min] : T.filter(i => !lib.has(i)), L = M.length ? M : T; return this.mover(g, id, { a: "abre", i: L[az(L.length)] }, az); },
    salir(g, id) { if (g.m !== "caza") return carrera.salir.call(this, g, id); if (g.orden.length < 3) return dos.salir(g, id); if (g.turno === id) g.turno = sig(g.orden, id); g.orden = quita(g.orden, id); ev(g, "sale", id); },
    ver(g, id) { // dónde están las minas no se sabe hasta el final
      const E = bm.vec(g.c, g.f), e = g.ev, z = g.m === "caza", y = z ? null : g.j[id], v = z ? g.v : y ? y.v : g.j[g.orden[0]] ? Array(g.c * g.f).fill(0) : [], b = { m: g.m, nv: g.nv, c: g.c, f: g.f, tot: g.tot, orden: g.orden, turno: g.turno, fin: g.fin, ult: g.ult, v, n: v.map((q, i) => q === 1 ? bm.num(g.t, E, i) : null), t: g.fin ? g.t : null, ev: !z && e.id != null && e.id !== id && !g.fin ? { ...e, i: undefined, L: undefined } : e };
      if (z) return { ...b, k: g.k, q: g.q, cu: Object.fromEntries(g.orden.map(i => [i, this.lleva(g, i)])), quedan: g.tot - Object.keys(g.q).length }; return { ...b, ms: g.ms, lim: g.lim, pri: g.pri, quedan: g.tot - v.filter(q => q === 2 || q === 4).length, yo: y ? { e: y.e, h: y.h, ok: y.ok, ya: y.ya, q: this.van(g, id) } : null, r: this.res(g), todo: this.tot(g) };
    }
  };

  /* ================= Fusión numérica ================= */
  // Las fichas nuevas salen de una semilla: en una sala, a todos les tocan las mismas. El celular juega al toque con esta misma cuenta y el servidor la repite
  const fu = {
    da(j, m) { j.s = (Math.imul(j.s, 1664525) + 1013904223) >>> 0; return Math.floor(j.s / 4294967296 * m); },
    nace(j) { const L = j.b.flatMap((v, i) => v ? [] : [i]); if (!L.length) return null; const i = L[fu.da(j, L.length)], v = fu.da(j, 10) ? 2 : 4; j.b[i] = v; return [i, v]; },
    nuevo(n, s) { const j = { b: Array(n * n).fill(0), p: 0, s: s >>> 0, k: 0, ya: false }; fu.nace(j); fu.nace(j); return j; },
    filas(n, d) { return Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => [a * n + b, a * n + n - 1 - b, b * n + a, (n - 1 - b) * n + a][d])); }, // 0 izquierda, 1 derecha, 2 arriba, 3 abajo
    corre(b, n, d) { const r = Array(n * n).fill(0), mv = []; let p = 0, h = 0; for (const F of fu.filas(n, d)) { let k = 0, u = -1; for (const i of F) { const v = b[i]; if (!v) continue; if (u >= 0 && r[F[u]] === v) { r[F[u]] = v * 2; p += v * 2; mv.push([i, F[u], v, 1]); u = -1; h = 1; } else { r[F[k]] = v; mv.push([i, F[k], v, 0]); if (F[k] !== i) h = 1; u = k++; } } } return h ? { b: r, mv, p } : null; },
    puede: (b, n) => [0, 1, 2, 3].some(d => fu.corre(b, n, d)),
    va(j, d) { if (j.ya) return null; const n = Math.sqrt(j.b.length), m = Math.max(...j.b), r = fu.corre(j.b, n, d); if (!r) return null; j.b = r.b; j.p += r.p; j.k++; const na = fu.nace(j); if (!fu.puede(j.b, n)) j.ya = true; return { d, mv: r.mv, p: r.p, na, mx: Math.max(...j.b), sube: Math.max(...j.b) > m ? 1 : 0 }; }
  };
  const fusion = { ...base, min: 2, max: 12, cfg: { m: "sala", n: 4, min: 3 }, ops: { n: [4, 5], min: [2, 3, 5] },
    crear(ids, cfg, az) { const n = cfg && cfg.n || 4, s = az(4294967295), g = { m: cfg && cfg.m === "solo" ? "solo" : "sala", n, min: cfg && cfg.min || 3, orden: [...ids], j: Object.fromEntries(ids.map(i => [i, fu.nuevo(n, s)])), fin: null, turno: null }; ev(g, "abre", null); return g; },
    quien: () => [], vivos: g => g.orden, clave: g => g.m, auto: g => g.fin || g.m === "solo" ? 0 : g.min * 60000, largo: () => true, tic(g) { this.cierra(g); ev(g, "tiempo", null); },
    cierra(g) { const m = Math.max(...g.orden.map(i => g.j[i].p)); g.fin = { g: g.m === "solo" ? g.orden : m ? g.orden.filter(i => g.j[i].p === m) : [], k: g.m === "solo" ? "lleno" : "" }; },
    mover(g, id, x) {
      if (g.fin) return "tarde"; const j = g.j[id]; if (!j) return "miras"; if (x.a === "listo") { if (j.ya) return "yalisto"; j.ya = true; ev(g, "deja", id); if (g.orden.every(i => g.j[i].ya)) this.cierra(g); return; }
      if (x.a !== "va" || typeof x.L !== "string" || !/^[0-3]{1,60}$/.test(x.L)) return "mal"; let u = null, meta = 0; for (const d of x.L) { const m0 = Math.max(...j.b), r = fu.va(j, +d); if (r) { u = r; if (m0 < 2048 && r.mx >= 2048) meta = 1; } } if (!u) return j.ya ? "yalisto" : "nomueve"; // en la sala llegan varias jugadas juntas
      ev(g, "va", id, g.m === "solo" ? { ...u, meta, ya: j.ya ? 1 : 0 } : { sube: u.sube, mx: u.mx, meta, ya: j.ya ? 1 : 0 }); if (g.orden.every(i => g.j[i].ya)) this.cierra(g);
    },
    solo() {}, salir(g, id) { g.orden = quita(g.orden, id); delete g.j[id]; ev(g, "sale", id); if (g.orden.length && g.orden.every(i => g.j[i].ya)) this.cierra(g); },
    ver(g, id) { const y = g.j[id]; return { m: g.m, n: g.n, min: g.min, orden: g.orden, turno: null, fin: g.fin, ev: g.ev, yo: y ? { ...y, b: [...y.b] } : null, r: Object.fromEntries(g.orden.map(i => [i, { p: g.j[i].p, mx: Math.max(...g.j[i].b), ya: g.j[i].ya, k: g.j[i].k, ...(g.fin ? { b: g.j[i].b } : {}) }])) }; }
  };

  /* ================= Secuencia ================= */
  // Solo: la app agrega un color cada vez. Entre varios: en tu turno repites toda la serie y agregas uno tuyo; quien falla sale
  const simon = { ...base, min: 2, max: 8, abierto: true, cfg: { m: "grupo", re: 1 }, ops: { re: [1, 0] },
    crear(ids, cfg, az) { const s = cfg && cfg.m === "solo", g = { m: s ? "solo" : "grupo", re: cfg && cfg.re === 0 ? 0 : 1, orden: [...ids], fuera: [], sec: s ? [az(4)] : [], p: 0, turno: s ? ids[0] : uno(ids, az), fin: null, max: 0 }; ev(g, "abre", g.turno); return g; },
    vivos: g => g.orden.filter(i => !g.fuera.includes(i)),
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (g.turno !== id) return "noturno"; if (x.a !== "toca" || ![0, 1, 2, 3].includes(x.c)) return "mal"; const c = x.c, n = g.sec.length;
      if (g.p < n && g.sec[g.p] !== c) { ev(g, "falla", id, { c, era: g.sec[g.p], p: g.p }); if (g.m === "solo") { g.fin = { g: [], k: "falla" }; g.turno = null; return; } this.saca(g, id); return; }
      if (g.p < n) { g.p++; ev(g, "toca", id, { c, p: g.p }); if (g.m === "solo" && g.p === n) { g.max = n; g.sec = [...g.sec, az(4)]; g.p = 0; g.ev.sig = 1; } return; }
      g.sec = [...g.sec, c]; g.max = g.sec.length; g.p = 0; g.turno = sig(g.orden, id, i => !g.fuera.includes(i)); ev(g, "toca", id, { c, p: g.sec.length, pone: 1, sig: 1 });
    },
    saca(g, id) { const s = sig(g.orden, id, i => i !== id && !g.fuera.includes(i)); g.fuera = [...g.fuera, id]; g.p = 0; const V = this.vivos(g); if (V.length < 2) { g.fin = { g: V, k: "ultimo" }; g.turno = null; } else { g.turno = s; g.ev.sig = 1; } },
    solo(g, id) { if (g.turno !== id) return "noturno"; ev(g, "falla", id, { c: null, era: g.p < g.sec.length ? g.sec[g.p] : null, p: g.p }); this.saca(g, id); }, // se le acabó el tiempo
    salir(g, id) { const t = g.turno === id, v = !g.fuera.includes(id), s = t ? sig(g.orden, id, i => i !== id && !g.fuera.includes(i)) : g.turno; g.orden = quita(g.orden, id); g.fuera = quita(g.fuera, id); ev(g, "sale", id); if (!v) return; const V = this.vivos(g); if (V.length < 2) { g.fin = { g: V, k: "sale" }; g.turno = null; } else if (t) { g.turno = s; g.p = 0; g.ev.sig = 1; } },
    ver: g => ({ ...g })
  };

  Object.assign(M0, { cajas, agua, minas, fusion, simon }); Object.assign(M0.U, { cj, ag, ABC, bm, fu });
})();

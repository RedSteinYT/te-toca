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

  /* ================= Muros ================= */
  // Nueve por nueve, contadas por filas de 0 a 80. Cada muro va en uno de los 64 cruces: 1 echado, 2 parado. Mide dos casillas, así que tapa dos pasos
  const mu = (() => {
    const META = [i => i < 9, i => i % 9 === 8, i => i > 71, i => i % 9 === 0], SALE = [76, 36, 4, 44], D4 = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // los cuatro lados, en el sentido del reloj: abajo, izquierda, arriba, derecha
    const libre = (m, y, x, d) => { // ¿se puede cruzar de esa casilla hacia ese lado?
      const [a, b] = D4[d], Y = y + a, X = x + b; if (Y < 0 || Y > 8 || X < 0 || X > 8) return false; const p = Math.min(y, Y), q = Math.min(x, X);
      return a ? !(x < 8 && m[p * 8 + x] === 1 || x > 0 && m[p * 8 + x - 1] === 1) : !(y < 8 && m[y * 8 + q] === 2 || y > 0 && m[(y - 1) * 8 + q] === 2);
    };
    const pasos = (m, k) => { const L = Array(81).fill(99), C = []; for (let i = 0; i < 81; i++) if (META[k](i)) { L[i] = 0; C.push(i); } for (let q = 0; q < C.length; q++) { const i = C[q], y = i / 9 | 0, x = i % 9; for (let d = 0; d < 4; d++) if (libre(m, y, x, d)) { const j = i + D4[d][0] * 9 + D4[d][1]; if (L[j] > 98) { L[j] = L[i] + 1; C.push(j); } } } return L; }; // cuánto le falta a cada casilla para llegar a esa meta
    // Un paso al lado; si ahí hay alguien, se salta por encima; si detrás hay un muro o el borde, se pasa por su costado
    const movs = (m, i, O) => { const y = i / 9 | 0, x = i % 9, r = []; for (let d = 0; d < 4; d++) { if (!libre(m, y, x, d)) continue; const Y = y + D4[d][0], X = x + D4[d][1], j = Y * 9 + X; if (!O.includes(j)) { r.push(j); continue; } if (libre(m, Y, X, d)) { const k = j + D4[d][0] * 9 + D4[d][1]; if (!O.includes(k)) r.push(k); continue; } for (const e of [(d + 1) % 4, (d + 3) % 4]) if (libre(m, Y, X, e)) { const k = j + D4[e][0] * 9 + D4[e][1]; if (!O.includes(k)) r.push(k); } } return [...new Set(r)]; };
    const cabe = (m, i, o) => { if (m[i]) return false; const y = i / 8 | 0, x = i % 8; return o === 1 ? !(x > 0 && m[i - 1] === 1 || x < 7 && m[i + 1] === 1) : !(y > 0 && m[i - 8] === 2 || y < 7 && m[i + 8] === 2); };
    const vale = (m, i, o, G) => { if (!cabe(m, i, o)) return "mucruza"; const q = m.slice(); q[i] = o; return G.every(([k, p]) => pasos(q, k)[p] < 99) ? "" : "muencierra"; }; // G: [lado, casilla] de cada quien. A nadie se lo puede encerrar
    // Los muros que de verdad estorban: los que cortan el camino corto del rival
    const estorba = (m, k, p, L) => { const r = new Set(); let i = p; for (let n = 0; n < 7 && L[i]; n++) { const y = i / 9 | 0, x = i % 9; let j = -1; for (let d = 0; d < 4; d++) if (libre(m, y, x, d)) { const z = i + D4[d][0] * 9 + D4[d][1]; if (L[z] < L[i]) { j = z; if (d % 2) { const q = Math.min(x, z % 9); if (y < 8) r.add((y * 8 + q) * 4 + 2); if (y > 0) r.add(((y - 1) * 8 + q) * 4 + 2); } else { const q = Math.min(y, z / 9 | 0); if (x < 8) r.add((q * 8 + x) * 4 + 1); if (x > 0) r.add((q * 8 + x - 1) * 4 + 1); } } } if (j < 0) break; i = j; } return [...r].map(q => [q >> 2, q & 3]); };
    // ---- busca: el rival de la app cuando se juega de a dos. Prueba cada jugada, la respuesta y la siguiente, hasta donde le alcance el tiempo
    // Lo que valen los muros que quedan guardados: gastar los primeros cuesta poco y los últimos, mucho. Por eso no los suelta todos de una vez
    const guarda = [0, 15, 26, 34, 40, 45, 49, 52, 55, 57, 59];
    const BORDE = Uint8Array.from({ length: 81 }, (_, i) => (i < 9 ? 1 : 0) | (i % 9 > 7 ? 2 : 0) | (i > 71 ? 4 : 0) | (i % 9 ? 0 : 8)), DE = [-9, 1, 9, -1], SAL = META.map(f => Array.from({ length: 81 }, (_, i) => i).filter(f));
    const cierra = (B, i, o) => { const c = (i / 8 | 0) * 9 + i % 8; if (o === 1) { B[c] ^= 4; B[c + 1] ^= 4; B[c + 9] ^= 1; B[c + 10] ^= 1; } else { B[c] ^= 2; B[c + 9] ^= 2; B[c + 1] ^= 8; B[c + 10] ^= 8; } }; // poner el muro dos veces lo quita
    const COLA = new Uint8Array(81), lejos = (B, k, L) => { L.fill(99); let n = 0; for (const i of SAL[k]) { L[i] = 0; COLA[n++] = i; } for (let q = 0; q < n; q++) { const i = COLA[q], b = B[i], d = L[i] + 1; for (let e = 0; e < 4; e++) if (!(b >> e & 1)) { const j = i + DE[e]; if (L[j] > d) { L[j] = d; COLA[n++] = j; } } } return L; };
    const busca = ({ m, K, P, W, seg = 0, hondo, ms, az, ruido = 0, flojera = 0 }) => {
      m = m.slice(); P = [...P]; W = [...W]; const B = BORDE.slice(), fin = Date.now() + ms, CORTA = {}, HOJ = Array.from({ length: 12 }, () => [new Uint8Array(81), new Uint8Array(81)]); m.forEach((o, i) => o && cierra(B, i, o));
      const nota = (q, a, b) => !W[0] && !W[1] ? a <= b ? 300 - a * 9 : b * 9 - 300 : (b - a) * 10 + guarda[W[q]] - guarda[W[1 - q]] + 5; // a: lo que le falta a quien juega; b, a su rival. Sin muros por poner ya solo queda la carrera
      const jug = (q, La, Lb, todo) => { // los tres pasos que más acercan y los muros que cortan el camino del rival
        const p = P[q], r = P[1 - q], V = []; for (let e = 0; e < 4; e++) { if (B[p] >> e & 1) continue; const j = p + DE[e]; if (j !== r) V.push(j); else if (!(B[j] >> e & 1)) V.push(j + DE[e]); else for (const z of [(e + 1) % 4, (e + 3) % 4]) if (!(B[j] >> z & 1)) V.push(j + DE[z]); }
        const M = V.sort((x, y) => La[x] - La[y]).slice(0, todo ? 5 : 3).map(j => j * 4); if (!W[q]) return M;
        const N = new Set(); let i = r; for (let n = 0; n < (todo ? 40 : 7) && Lb[i]; n++) { let j = -1; for (let e = 0; e < 4; e++) { if (B[i] >> e & 1) continue; const z = i + DE[e]; if (Lb[z] >= Lb[i]) continue; j = z; const c = Math.min(i, z), y = c / 9 | 0, x = c % 9; if (e % 2) { if (y < 8) N.add((y * 8 + x) * 4 + 2); if (y) N.add((y * 8 - 8 + x) * 4 + 2); } else { if (x < 8) N.add((y * 8 + x) * 4 + 1); if (x) N.add((y * 8 + x - 1) * 4 + 1); } } if (j < 0) break; i = j; }
        for (const c of N) if (cabe(m, c >> 2, c & 3)) M.push(c); return M; };
      const da = (q, c) => { if (c & 3) { m[c >> 2] = c & 3; cierra(B, c >> 2, c & 3); W[q]--; } else { const d = P[q]; P[q] = c >> 2; return d; } }, quita1 = (q, c, d) => { if (c & 3) { m[c >> 2] = 0; cierra(B, c >> 2, c & 3); W[q]++; } else P[q] = d; };
      const va = (q, h, al, be, n) => { // lo que vale la mesa para q, a quien le toca
        if (Date.now() > fin) throw CORTA; const [La, Lb] = HOJ[n]; lejos(B, K[q], La); lejos(B, K[1 - q], Lb); const a = La[P[q]], b = Lb[P[1 - q]]; if (a > 98 || b > 98) return null; if (!b) return -900 + n; if (!h) return nota(q, a, b);
        let v = -1e9; for (const c of jug(q, La, Lb)) { const d = da(q, c); let r; try { r = va(1 - q, h - 1, -be, -al, n + 1); } finally { quita1(q, c, d); } if (r === null) continue; r = -r; if (r > v) v = r; if (v > al) al = v; if (al >= be) break; } return v < -1e8 ? nota(q, a, b) : v; };
      const La = lejos(B, K[0], new Uint8Array(81)), Lb = lejos(B, K[1], new Uint8Array(81)), apura = Lb[P[1]] < 4 && Lb[P[1]] <= La[P[0]], multa = c => c & 3 ? flojera + (!apura && seg > 1 ? (seg - 1) * 14 : 0) : 0; // más de dos muros seguidos, solo si valen mucho o si el rival está por llegar. «flojera» es lo que le cuesta ponerlos a los niveles más fáciles
      let V = jug(0, La, Lb, 1).map(c => [c, 0, az(ruido + 1)]);
      const pasada = h => { const N = []; let al = -1e9; for (const [c, , u] of V) { const d = da(0, c); let r; try { r = va(1, h, -1e9, ruido ? 1e9 : -al + 60, 1); } finally { quita1(0, c, d); } if (r === null) continue; r = -r - multa(c) + u; N.push([c, r, u]); if (r > al) al = r; } V = N.sort((a, b) => b[1] - a[1]); };
      pasada(0); try { for (let h = 1; h <= hondo; h++) pasada(h); } catch (e) { if (e !== CORTA) throw e; }
      if (!V.length) return null; const L = V.filter(x => x[1] === V[0][1]), c = L[az(L.length)][0]; return c & 3 ? ["muro", c >> 2, c & 3] : ["va", c >> 2];
    };
    return { META, SALE, D4, libre, pasos, movs, cabe, vale, estorba, busca, guarda };
  })();
  const muros = { ...dos, max: 4, cupo: n => n === 3 ? 2 : Math.min(n, 4), // se juega de a dos o de a cuatro
    crear(ids, cfg, az) { const n = ids.length, S = n === 2 ? [0, 2] : [0, 1, 2, 3], g = { orden: [...ids], k: Object.fromEntries(ids.map((i, q) => [i, S[q]])), p: Object.fromEntries(ids.map((i, q) => [i, mu.SALE[S[q]]])), w: Object.fromEntries(ids.map(i => [i, n === 2 ? 10 : 5])), m: Array(64).fill(0), d: Array(64).fill(null), turno: uno(ids, az), ult: null, fin: null }; ev(g, "abre", g.turno); return g; },
    otros: (g, id) => g.orden.filter(i => i !== id).map(i => g.p[i]), movs(g, id) { return mu.movs(g.m, g.p[id], this.otros(g, id)); }, G: g => g.orden.map(i => [g.k[i], g.p[i]]), pone: (g, id, i, o) => g.w[id] ? mu.vale(g.m, i, o, muros.G(g)) : "sinmuros",
    pasa(g, id) { g.turno = sig(g.orden, id); for (let q = 0; q < g.orden.length && !g.w[g.turno] && !this.movs(g, g.turno).length; q++) g.turno = sig(g.orden, g.turno); }, // quien no puede ni moverse ni poner un muro, pasa
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return g.orden.length > 2 ? "mal" : this.rinde(g, id); if (g.turno !== id) return "noturno"; const i = x.i; if (!Number.isInteger(i)) return "mal";
      if (x.a === "va") { if (!this.movs(g, id).includes(i)) return "nollega"; const de = g.p[id]; g.p = { ...g.p, [id]: i }; g.ult = null; g.se = { ...g.se, [id]: 0 }; ev(g, "va", id, { de, i }); if (mu.META[g.k[id]](i)) { g.fin = { g: [id], k: "llego" }; g.turno = null; } else this.pasa(g, id); return; }
      if (x.a !== "muro" || i < 0 || i > 63 || x.o !== 1 && x.o !== 2) return "mal"; const e = this.pone(g, id, i, x.o); if (e) return e; g.m = g.m.slice(); g.m[i] = x.o; g.d = g.d.slice(); g.d[i] = g.k[id]; g.w = { ...g.w, [id]: g.w[id] - 1 }; g.se = { ...g.se, [id]: (g.se && g.se[id] || 0) + 1 }; g.ult = i; ev(g, "muro", id, { i, o: x.o }); this.pasa(g, id);
    },
    piensa(g, id, niv, az) {
      const az1 = L => L[az(L.length)], k = g.k[id], O = g.orden.filter(i => i !== id), M = this.movs(g, id), L = mu.pasos(g.m, k), seg = g.se && g.se[id] || 0;
      if (M.length && az(20) < (niv < 2 ? 6 : niv < 3 && O.length > 1 ? 3 : 0)) return ["va", az1(M)]; const ya = M.find(i => mu.META[k](i)); if (ya != null) return ["va", ya];
      if (O.length === 1) return mu.busca({ m: g.m, K: [k, g.k[O[0]]], P: [g.p[id], g.p[O[0]]], W: [g.w[id], g.w[O[0]]], seg, az, ...[{ hondo: 0, ms: 60, ruido: 16, flojera: g.w[id] > 9 ? 6 : 10 }, { hondo: 1, ms: 120, ruido: 11, flojera: g.w[id] > 9 ? 0 : 4 }, { hondo: 9, ms: 300 }][Math.max(1, Math.min(3, niv)) - 1] }) || (M.length ? ["va", az1(M)] : null);
      // De a cuatro nadie puede calcularlo todo: cuenta lo que le falta a cada quien, sobre todo a quien va primero, y frena con un muro al que está por llegar
      const n = g.orden.length, me = g.orden.indexOf(id), D = (m, i) => mu.pasos(m, g.k[i])[g.p[i]], T = O.map(r => [r, (g.orden.indexOf(r) - me + n) % n / n]);
      const nota = (m, d) => { let b = 99, s = 0; for (const [r, z] of T) { const x = D(m, r); b = Math.min(b, x + z); s += x - ([40, 20, 8][x] || 0); } return b * 10 + s - d * 12; }, V = M.map(i => [["va", i], nota(g.m, L[i])]);
      if (g.w[id]) for (const r of O) for (const [i, o] of mu.estorba(g.m, g.k[r], g.p[r], mu.pasos(g.m, g.k[r]))) { if (mu.vale(g.m, i, o, this.G(g))) continue; const m = g.m.slice(); m[i] = o; V.push([["muro", i, o], nota(m, D(m, id)) - (5 - g.w[id]) * 2 - (seg > 1 ? 8 : 0)]); }
      if (!V.length) return null; V.forEach(q => q[1] += az([30, 15, 1][Math.max(1, Math.min(3, niv)) - 1])); const b = Math.max(...V.map(q => q[1])); return az1(V.filter(q => q[1] === b).map(q => q[0]));
    },
    solo(g, id, az, niv = 2) { const j = this.piensa(g, id, niv, az); if (!j) { this.pasa(g, id); ev(g, "sale", null); return; } return this.mover(g, id, { a: j[0], i: j[1], o: j[2] }, az); },
    salir(g, id) { if (g.orden.length < 3) return dos.salir(g, id); const t = g.turno === id; g.orden = quita(g.orden, id); if (t) g.turno = null; ev(g, "sale", id); if (t) { const L = Object.keys(g.k), q = L.indexOf(String(id)); g.turno = g.orden.find(i => L.indexOf(String(i)) > q) || g.orden[0]; } },
    ver(g, id) { const t = g.turno; return { ...g, movs: t != null && !g.fin ? this.movs(g, t) : [], fa: Object.fromEntries(g.orden.map(i => [i, mu.pasos(g.m, g.k[i])[g.p[i]]])) }; }
  };

  /* ================= Subasta ================= */
  // Un solo celular en la mesa. Se ofrece en voz alta cuántas cosas de un tema puede decir cada quien; cuando nadie sube, "¡Dilas!", y a contar contra el reloj
  const subasta = { ...base, min: 2, max: 10, abierto: true, cfg: { me: 3, s: 30 }, ops: { me: [3, 5, 7], s: [20, 30, 45] },
    crear(ids, cfg, az, da) { const g = { orden: [...ids], pts: Object.fromEntries(ids.map(i => [i, 0])), me: cfg.me || 3, s: cfg.s || 30, T: da && da.length ? [...da] : ["Frutas"], q: -1, ro: 0, fin: null }; this.ronda(g); return g; },
    ronda(g) { g.ro++; g.q = (g.q + 1) % g.T.length; g.of = 0; g.de = g.ant = g.ret = null; g.van = 0; g.gan = null; g.fase = "puja"; ev(g, "tema", null, { ro: g.ro }); },
    quien: g => g.fin ? [] : [g.orden[0]], clave: g => `${g.ro}${g.fase}`, auto: g => !g.fin && g.fase === "dilas" ? g.s * 1000 : 0, tic(g) { this.cierra(g, false, 1); },
    cierra(g, ok, t) { g.ok = ok; g.gan = ok ? g.de : g.ret; g.pts[g.gan]++; g.fase = "res"; ev(g, "res", g.gan, { ok: ok ? 1 : 0, t: t ? 1 : 0 }); },
    mover(g, id, x) {
      if (g.fin) return "tarde"; const n = x.n, si = i => g.orden.includes(i);
      if (x.a === "tema") { if (g.fase !== "puja" || g.de != null) return "tarde"; g.q = (g.q + 1) % g.T.length; return void ev(g, "tema", null, { otro: 1 }); }
      if (x.a === "puja") { if (g.fase !== "puja") return "tarde"; if (!si(x.i) || !Number.isInteger(n) || n < 1 || n > 60) return "mal"; if (x.i !== g.de) { if (n <= g.of) return "subamas"; g.ant = g.de; g.de = x.i; } else if (n === g.of) return "mal"; g.of = n; return void ev(g, "puja", x.i, { q: n }); } // quien va ganando puede corregir su número
      if (x.a === "dilas") { if (g.fase !== "puja" || g.de == null) return "sinoferta"; const r = g.orden.length === 2 ? g.orden.find(i => i !== g.de) : x.r; if (!si(r) || r === g.de) return "mal"; g.ret = r; g.fase = "dilas"; g.van = 0; return void ev(g, "dilas", g.de, { r }); }
      if (x.a === "van") { if (g.fase !== "dilas") return "tarde"; if (x.d !== 1 && x.d !== -1 || g.van + x.d < 0) return "mal"; g.van += x.d; ev(g, "van", g.de, { q: g.van, d: x.d }); if (g.van >= g.of) this.cierra(g, true); return; }
      if (x.a === "nopudo") { if (g.fase !== "dilas") return "tarde"; return void this.cierra(g, false); }
      if (x.a === "seguir") { if (g.fase !== "res") return "tarde"; const m = Math.max(...g.orden.map(i => g.pts[i])); if (m >= g.me) { g.fin = { g: g.orden.filter(i => g.pts[i] === m), k: "" }; return void ev(g, "acaba", null); } return void this.ronda(g); } return "mal";
    },
    solo() {}, salir() {}, ver: g => ({ ...g, T: undefined, te: g.T[g.q] })
  };

  /* ================= Dos verdades y una mentira ================= */
  // En sala escriben todos a la vez y después se pasa de uno en uno. Con un celular se cuentan en voz alta y solo se marca, a escondidas, cuál es la mentira
  const verdades = { ...base, min: 2, max: 10, tapado: 1, cfg: { m: "sala", v: 1 }, ops: { v: [1, 2] },
    crear(ids, cfg, az) { const m = cfg && cfg.m || "sala", q = az(ids.length), g = { m, orden: [...ids], fila: [...ids.slice(q), ...ids.slice(0, q)], v: cfg && cfg.v || 1, ci: 0, ro: 0, h: {}, ya: {}, pts: Object.fromEntries(ids.map(i => [i, 0])), vo: {}, pon: null, turno: null, fin: null }; this.ciclo(g); return g; },
    tapa: g => g.fase === "marca" || g.fase === "vota", ciclo(g) { g.ci++; g.h = {}; g.ya = {}; if (g.m === "sala") { g.fase = "escribe"; ev(g, "escribe", null, { ci: g.ci }); } else { g.cola = [...g.fila]; this.otro(g); } },
    tot: g => g.m === "sala" && g.fase === "escribe" ? null : g.ro + g.cola.length + (g.v - g.ci) * g.fila.length,
    otro(g) { // le toca al siguiente que tenga algo que contar
      const p = g.cola.shift(); if (p == null) return g.ci < g.v && g.orden.length > 1 ? this.ciclo(g) : this.acaba(g); g.pon = p; g.vo = {}; g.gan = null; g.ro++; if (g.m === "sala") { g.fase = "vota"; g.turno = null; ev(g, "cuenta", p); } else { g.fase = "marca"; g.turno = p; ev(g, "marca", p); }
    },
    acaba(g) { const m = Math.max(...g.orden.map(i => g.pts[i])), w = g.orden.filter(i => g.pts[i] === m); g.fin = { g: w.length === g.orden.length ? [] : w, k: "" }; g.turno = null; ev(g, "acaba", null); },
    adi: g => g.orden.filter(i => i !== g.pon), faltan: g => g.fase === "escribe" ? g.orden.filter(i => !g.ya[i]) : g.fase === "vota" ? verdades.adi(g).filter(i => g.vo[i] == null) : [],
    quien(g) { return g.fin ? [] : g.fase === "marca" ? [g.pon] : g.fase === "res" ? g.m === "sala" ? [] : [g.pon] : this.faltan(g); }, clave: g => `${g.ci}${g.ro}${g.fase}`, auto: g => g.fin || g.m !== "sala" ? 0 : { escribe: 180000, vota: 45000, res: 14000 }[g.fase] || 0, largo: () => true,
    tic(g) { if (g.fase === "escribe") this.arranca(g); else if (g.fase === "vota") this.cierra(g, 1); else this.otro(g); },
    arranca(g) { g.cola = g.fila.filter(i => g.h[i] && g.orden.includes(i)); if (!g.cola.length) return this.acaba(g); this.otro(g); },
    cierra(g, t) { const me = g.m === "sala" ? g.h[g.pon].me : g.me, A = this.adi(g).filter(i => g.vo[i] != null), gan = {}; for (const i of A) if (g.vo[i] === me) gan[i] = 1; const c = A.filter(i => g.vo[i] !== me).length; if (c && g.orden.includes(g.pon)) gan[g.pon] = c; for (const i in gan) g.pts[i] += gan[i]; g.gan = gan; g.fase = "res"; g.turno = g.m === "sala" ? null : g.pon; ev(g, "res", g.pon, { me, c, t: t ? 1 : 0 }); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id)) return "miras"; if (x.a === "seguir") return g.fase !== "res" ? "tarde" : void this.otro(g);
      if (x.a === "pone") { if (g.fase !== "escribe") return "tarde"; if (g.ya[id]) return "yalisto"; if (!Array.isArray(x.f) || x.f.length !== 3 || x.f.some(t => typeof t !== "string" || t.length > 120)) return "mal"; const F = x.f.map(t => ag.limpia(t).slice(0, 80)); if (F.some(t => t.length < 3)) return "vdfalta"; if (new Set(F.map(ag.llano)).size < 3) return "vdigual"; const o = mez([0, 1, 2], az); g.h[id] = { f: o.map(i => F[i]), me: o.indexOf(2) }; g.ya[id] = 1; ev(g, "pone", id); if (!this.faltan(g).length) this.arranca(g); return; }
      if (x.a === "paso") { if (g.fase !== "escribe") return "tarde"; if (g.ya[id]) return "yalisto"; g.ya[id] = 1; ev(g, "pone", id, { no: 1 }); if (!this.faltan(g).length) this.arranca(g); return; }
      if (![0, 1, 2].includes(x.i)) return "mal"; if (x.a === "marca") { if (g.fase !== "marca" || g.pon !== id) return "noturno"; g.me = x.i; g.fase = "vota"; g.turno = this.adi(g)[0]; return void ev(g, "lista", id); }
      if (x.a !== "vota") return "mal"; if (g.fase !== "vota") return "tarde"; if (id === g.pon) return "noturno"; if (g.vo[id] != null) return "yalisto"; if (g.m === "pasa" && g.turno !== id) return "noturno"; g.vo[id] = x.i; ev(g, "vota", id); const F = this.faltan(g); if (!F.length) this.cierra(g); else if (g.m === "pasa") g.turno = F[0];
    },
    solo(g, id, az) { return this.mover(g, id, g.fase === "escribe" ? { a: "paso" } : g.fase === "marca" ? { a: "marca", i: az(3) } : g.fase === "vota" ? { a: "vota", i: az(3) } : { a: "seguir" }, az); },
    salir(g, id) {
      const p = g.pon === id; g.orden = quita(g.orden, id); g.fila = quita(g.fila, id); if (g.cola) g.cola = quita(g.cola, id); delete g.h[id]; delete g.vo[id]; ev(g, "sale", id); if (g.orden.length < 2) { g.fin = { g: [...g.orden], k: "sale" }; g.turno = null; return; }
      if (g.fase === "escribe") { if (!this.faltan(g).length) this.arranca(g); } else if (p && g.fase !== "res") this.otro(g); else if (g.fase === "vota") { const F = this.faltan(g); if (!F.length) this.cierra(g); else if (g.m === "pasa") g.turno = F[0]; }
    },
    ver(g, id) { const r = g.fase === "res" || g.fin, H = g.m === "sala" && g.fase !== "escribe" && g.pon != null && g.h[g.pon]; return { m: g.m, orden: g.orden, fase: g.fase, ci: g.ci, v: g.v, ro: g.ro, tot: g.fin ? g.ro : this.tot(g), pon: g.pon, turno: g.turno, pts: g.pts, fin: g.fin, ev: g.ev.k === "vota" && g.ev.id !== id ? { ...g.ev } : g.ev, f: H ? H.f : null, me: r && g.ev.k !== "acaba" || g.pon === id && g.fase !== "escribe" && g.fase !== "marca" ? H ? H.me : g.me : null, gan: r ? g.gan || {} : null, vo: r ? g.vo : id in g.vo ? { [id]: g.vo[id] } : {}, faltan: g.fin ? [] : this.faltan(g), mia: g.fase === "escribe" && g.h[id] ? g.h[id] : null, listo: !!g.ya[id] }; }
  };

  /* ================= Tutti Frutti ================= */
  // Una letra y seis categorías. En sala escriben todos a la vez y el primero que llena todo grita ¡Stop!; con un celular se juega en papel y la app gira la letra, toma el tiempo y suma
  const tf = {
    LET: [..."ABCDEFGHIJLMNOPRSTUV"], CLA: ["Nombre", "Apellido", "Animal", "País o ciudad", "Comida", "Cosa"],
    DIV: ["Algo de la refri", "Excusa para llegar tarde", "Nombre para un perro", "Algo que llevas a la playa", "Alguien famoso", "Algo que huele feo", "Regalo que nadie quiere", "Canción", "Película o serie", "Algo que da miedo", "Algo del colegio", "Algo que se rompe fácil", "Algo que vuela", "Algo redondo", "Algo del mercado", "Apodo", "Profesión", "Deporte o juego", "Marca", "Parte del cuerpo", "Ropa", "Algo de la mochila", "Dulce o postre", "Algo que hace ruido", "Algo de la cocina", "Algo que se pierde siempre", "Algo que crece", "Personaje de dibujos", "Algo pequeñito", "Algo que haces un domingo"],
    cats: (ca, az) => ca === 1 ? [...tf.CLA] : ca === 2 ? mez([...tf.DIV], az).slice(0, 6) : [...mez([...tf.CLA], az).slice(0, 3), ...mez([...tf.DIV], az).slice(0, 3)],
    pela: t => { const L = ag.llano(t).replace(/[^A-ZÑ0-9 ]/g, " ").trim().split(/ +/); while (L.length > 1 && ["EL", "LA", "LOS", "LAS", "UN", "UNA", "UNOS", "UNAS"].includes(L[0])) L.shift(); return L.join(" "); }, // sin artículo: "la mesa" vale con M; y como "La Paz" se llama así, también vale con L
    va: (t, l) => tf.pela(t)[0] === l || ag.llano(t).replace(/[^A-ZÑ0-9]/g, "")[0] === l, igual: t => { const p = tf.pela(t).replace(/ /g, ""); return p.length > 4 ? p.replace(/(ES|S)$/, "") : p; }
  };
  const tutti = { ...base, min: 2, max: 10, abierto: true, cfg: { m: "sala", ca: 1, ro: 3, s: 120 }, ops: { ca: [1, 2, 3], ro: [3, 5, 8, 0], s: [60, 90, 120, 180, 0] },
    crear(ids, cfg, az) { const m = cfg && cfg.m || "sala", c = cfg || {}, g = { m, orden: [...ids], cat: tf.cats(c.ca || 1, az), tot: c.ro || (m === "sala" ? 3 : 0), s: c.s || (m === "sala" ? 120 : 0), ro: 0, bol: mez([...tf.LET], az), pts: Object.fromEntries(ids.map(i => [i, 0])), his: [], fin: null, turno: null }; this.ronda(g); return g; },
    ronda(g) { g.ro++; g.l = g.bol[(g.ro - 1) % g.bol.length]; g.h = {}; g.vac = {}; g.du = {}; g.ok = {}; g.stop = null; g.gan = null; g.ant = null; g.fase = "gira"; ev(g, "gira", null, { l: g.l }); },
    quien: g => g.fin ? [] : g.m === "papel" ? [g.orden[0]] : tutti.faltan(g), faltan: g => g.fase === "alto" ? g.orden.filter(i => !g.h[i]) : g.fase === "revisa" ? g.orden.filter(i => !g.ok[i]) : [],
    clave: g => `${g.ro}${g.fase}${g.ot || 0}`, largo: () => true, auto: g => g.fin ? 0 : g.fase === "gira" ? 3400 : g.fase === "escribe" ? g.s * 1000 : g.m === "papel" ? 0 : { alto: 3000, revisa: 120000, tabla: 15000 }[g.fase] || 0,
    tic(g) { if (g.fase === "gira") { g.fase = "escribe"; ev(g, "escribe", null); } else if (g.fase === "escribe") this.alto(g, null); else if (g.fase === "alto") this.revisa(g); else if (g.fase === "revisa") this.cierra(g); else this.sigue(g); },
    alto(g, id) { g.stop = id; g.fase = g.m === "papel" ? "anota" : "alto"; ev(g, "stop", id); }, revisa(g) { g.fase = "revisa"; for (const i of g.orden) if (!g.h[i]) { g.h[i] = g.cat.map(() => ""); g.vac[i] = 1; } ev(g, "revisa", null); },
    hoja: (g, w) => !Array.isArray(w) || w.length !== g.cat.length || w.some(t => typeof t !== "string" || t.length > 80) ? null : w.map(t => ag.limpia(t).slice(0, 26)),
    // Vale si empieza con la letra y no la tacharon más de la mitad de los demás. Diez si nadie más la puso, cinco si se repite
    vale: (g, i, c) => { const w = g.h[i] && g.h[i][c]; return !!w && tf.va(w, g.l) && (g.du[`${c},${i}`] || []).filter(q => g.orden.includes(q)).length * 2 <= g.orden.length - 1; }, saca(g, i, c) { if (!this.vale(g, i, c)) return 0; const t = tf.igual(g.h[i][c]); return g.orden.some(q => q !== i && this.vale(g, q, c) && tf.igual(g.h[q][c]) === t) ? 5 : 10; }, suma(g, i) { return g.cat.reduce((a, _, c) => a + this.saca(g, i, c), 0); },
    cierra(g) { const G = Object.fromEntries(g.orden.map(i => [i, this.suma(g, i)])); this.anota(g, G); }, anota(g, G) { for (const i in G) g.pts[i] += G[i]; g.gan = G; g.his.push(g.l); g.fase = "tabla"; ev(g, "tabla", null); },
    acaba(g) { const m = Math.max(...g.orden.map(i => g.pts[i])), w = g.orden.filter(i => g.pts[i] === m); g.fin = { g: w.length === g.orden.length ? [] : w, k: "" }; ev(g, "acaba", null); }, sigue(g) { if (g.tot && g.ro >= g.tot || g.orden.length < 2 || g.ro >= 40) return this.acaba(g); this.ronda(g); },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id)) return "miras"; const F = g.fase, p = g.m === "papel";
      if (x.a === "seguir") return F !== "tabla" ? "tarde" : void this.sigue(g);
      if (p) {
        if (x.a === "otra") { if (F !== "escribe") return "tarde"; g.bol.push(g.bol.splice(g.ro - 1, 1)[0]); g.l = g.bol[g.ro - 1]; g.ot = (g.ot || 0) + 1; g.fase = "gira"; return void ev(g, "gira", null, { l: g.l }); }
        if (x.a === "stop") return F !== "escribe" ? "tarde" : void this.alto(g, null);
        if (x.a === "anota") { if (F !== "anota") return "tarde"; const G = {}; for (const i of g.orden) { const n = x.p && x.p[i]; if (!Number.isInteger(n) || n < 0 || n > 200 || n % 5) return "tfcinco"; G[i] = n; } return void this.anota(g, G); }
        if (x.a === "corrige") { if (F !== "tabla") return "tarde"; for (const i in g.gan) g.pts[i] -= g.gan[i]; g.his.pop(); g.ant = g.gan; g.gan = null; g.fase = "anota"; return void ev(g, "corrige", null); }
        if (x.a === "acabar") return F !== "tabla" ? "tarde" : void this.acaba(g); return "mal";
      }
      if (x.a === "stop") { if (F !== "escribe") return "tarde"; const w = this.hoja(g, x.w); if (!w) return "mal"; if (w.some(t => !t)) return "tffalta"; if (w.some(t => !tf.va(t, g.l))) return "tfletra"; g.h[id] = w; return void this.alto(g, id); }
      if (x.a === "hoja") { if (F !== "alto" && !(F === "revisa" && g.vac[id])) return "tarde"; if (g.h[id] && !g.vac[id]) return "yalisto"; const w = this.hoja(g, x.w); if (!w) return "mal"; g.h[id] = w; delete g.vac[id]; return void ev(g, "hoja", id); } // la que llega un poquito tarde, también vale
      if (x.a === "duda") { if (F !== "revisa") return "tarde"; const { c, i } = x; if (!Number.isInteger(c) || c < 0 || c >= g.cat.length || !g.orden.includes(i) || i === id || !g.h[i][c] || !tf.va(g.h[i][c], g.l)) return "mal"; const k = `${c},${i}`, L = g.du[k] || []; g.du = { ...g.du, [k]: L.includes(id) ? quita(L, id) : [...L, id] }; return void ev(g, "duda", id, { c, i, on: L.includes(id) ? 0 : 1 }); }
      if (x.a === "listo") { if (F !== "revisa") return "tarde"; if (g.ok[id]) return "yalisto"; g.ok[id] = 1; ev(g, "listo", id); if (!this.faltan(g).length) this.cierra(g); return; } return "mal";
    },
    solo(g, id, az) { if (g.fase === "alto") { g.h[id] = g.cat.map(() => ""); g.vac[id] = 1; ev(g, "hoja", id); } else if (g.fase === "revisa") return this.mover(g, id, { a: "listo" }); },
    salir(g, id) { g.orden = quita(g.orden, id); delete g.h[id]; ev(g, "sale", id); if (g.orden.length < 2) { g.fin = { g: [...g.orden], k: "sale" }; return; } if (g.fase === "revisa" && !this.faltan(g).length) this.cierra(g); },
    ver(g, id) { const ab = g.m === "sala" && (g.fase === "revisa" || g.fase === "tabla"); return { m: g.m, orden: g.orden, cat: g.cat, tot: g.tot, s: g.s, ro: g.ro, l: g.l, his: g.his, fase: g.fase, stop: g.stop, pts: g.pts, gan: g.gan, ant: g.ant, turno: null, fin: g.fin, ev: g.ev, listo: !!g.ok[id], di: !!g.h[id] && !g.vac[id], faltan: g.fin ? [] : g.m === "papel" ? [] : this.faltan(g), hs: ab ? Object.fromEntries(g.orden.map(i => [i, g.h[i].map((w, c) => ({ w, si: this.vale(g, i, c) ? 1 : 0, p: this.saca(g, i, c), du: g.du[`${c},${i}`] || [], mal: w && !tf.va(w, g.l) ? 1 : 0 }))])) : null }; }
  };

  /* ================= Rompecabezas que se juegan al toque ================= */
  // Cada uno pone: arma(c, az), los tableros; ini(t), cómo empieza uno; pon(t, s, m), qué deja la jugada m sobre s, o null si no se puede; lista(t, s), si ya salió; y va(t, s), de 0 a 1, cuánto lleva
  // El celular juega al instante con esta misma cuenta y le manda las jugadas al servidor en tandas, que las repite. Las jugadas son textos cortos: "u" deshace y "r" empieza el tablero de nuevo
  const pi = {
    nuevo: (J, T) => ({ n: 0, s: J.ini(T[0]), hi: [], k: 0, mv: 0, ok: false, ya: false, ms: 0 }),
    va(J, T, j, m, dia) {
      if (j.ok || j.ya || j.n >= T.length) return null; const t = T[j.n]; let r;
      if (m === "u") { if (!j.hi.length || dia) return null; const a = j.hi[j.hi.length - 1]; j.hi = j.hi.slice(0, -1); j.mv = a[1]; r = [a[0], { des: 1, antes: j.s }]; }
      else { if (m === "r") { const s = J.ini(t); if (J.igual(s, j.s)) return null; r = [s, { ini: 1 }]; } else r = J.pon(t, j.s, m); if (!r) return null; if (!dia) j.hi = [...j.hi.slice(-39), [j.s, j.mv]]; j.mv = m === "r" ? 0 : j.mv + 1; }
      j.s = r[0]; j.k++; const o = { m, ...r[1] }; if (J.lista(t, j.s)) { o.sale = 1; o.s = j.s; o.mv = j.mv; o.q = j.n; j.n++; if (j.n < T.length) { j.s = J.ini(T[j.n]); j.hi = []; j.mv = 0; o.otro = 1; } else { j.hi = []; o.todo = 1; } } return o;
    }
  };
  const rompe = J => { J = { igual: (a, b) => a === b, sin: 0, ...J }; const O = { ...carrera, cfg: J.cfg, ops: J.ops, J, deDia: J.deDia,
    crear(ids, cfg, az, da) { const c = { ...J.cfg, ...cfg }, solo = c.m === "solo", A = da ? [da] : J.arma(c, az, solo), T = A.map(a => a.t), g = { m: solo ? "solo" : "sala", dia: da ? 1 : 0, cf: { ...Object.fromEntries(Object.keys(J.ops).map(k => [k, c[k]])), ...(da && da.cf) }, T, sol: A.map(a => a.sol || null), orden: [...ids], j: Object.fromEntries(ids.map(i => [i, pi.nuevo(J, T)])), turno: solo ? ids[0] : null, fin: null }; this.corre(g, J.min(g.cf)); ev(g, "abre", null); return g; },
    van: (g, i) => { const j = g.j[i]; return j.n + (j.n < g.T.length ? Math.floor(J.va(g.T[j.n], j.s) * 990) / 1000 : 0); }, tot: g => g.T.length,
    mover(g, id, x, az, tr = 0) {
      if (g.fin) return "tarde"; const j = g.j[id], T = g.ms + tr; if (!j) return "miras"; if (this.acabo(g, id)) return "yalisto"; if (x.a === "listo") return this.deja(g, id);
      if (x.a !== "va" || !Array.isArray(x.L) || !x.L.length || x.L.length > 80 || x.L.some(m => typeof m !== "string" || m.length > 260)) return "mal"; let u = null, b = 0; for (const m of x.L) { const r = pi.va(J, g.T, j, m, g.dia); if (r) { u = r; if (r.sale) b++; } } if (!u) return "nosepuede"; // en la sala llegan varias jugadas juntas
      ev(g, "va", id, g.m === "solo" ? u : b ? { b } : {}); if (j.n >= g.T.length) this.llega(g, id, T);
    },
    res(g) { const R = carrera.res.call(this, g); for (const i in R) R[i].n = g.j[i].n; return R; },
    ver(g, id) { const e = g.ev, y = g.j[id]; return { m: g.m, dia: g.dia, cf: g.cf, T: g.T, orden: g.orden, turno: g.turno, fin: g.fin, ms: g.ms, lim: g.lim, pri: g.pri, ev: e, yo: y ? { ...y } : null, r: this.res(g), todo: this.tot(g), sol: g.fin ? g.sol : null }; }
  }; return O; };
  const TAB = typeof module !== "undefined" ? require("./tableros") : TABLEROS, varios = (k, f) => { const L = [], V = new Set(); for (let q = 0; L.length < k && q < 60; q++) { const [i, a] = f(); if (!V.has(i)) { V.add(i); L.push(a); } } return L; }, SERIE = 3;
  // Cuál toca de los N que hay: ninguno se repite hasta que salen todos. Los que ya salieron se anotan en c.vis, que guardan el celular (jugando sin sala) y la sala
  const saca = (c, k, N, az) => { const o = c.vis || {}, V = (o[k] || []).filter(i => i < N), W = V.length < N ? V : V.slice(-1), L = Array.from({ length: N }, (_, i) => i).filter(i => !W.includes(i)), i = L[az(L.length)]; o[k] = [...W, i]; return i; };

  /* ---------- Hanói ---------- */
  // El estado dice en qué poste está cada disco, del más chico al más grande. Vale terminar en cualquiera de los otros dos postes
  const hanoi = rompe({ cfg: { m: "sala", d: 4 }, ops: { d: [3, 4, 5, 6, 7, 8] }, min: c => ({ 3: 3, 4: 4, 5: 6, 6: 8, 7: 12, 8: 16 })[c.d], arma: c => [{ t: { d: c.d } }], ini: t => "0".repeat(t.d),
    pon(t, s, m) { if (!/^[0-2][0-2]$/.test(m) || m[0] === m[1]) return null; const i = s.indexOf(m[0]), b = s.indexOf(m[1]); if (i < 0 || b >= 0 && b < i) return null; return [s.slice(0, i) + m[1] + s.slice(i + 1), { i, de: +m[0], al: +m[1] }]; },
    lista: (t, s) => s[0] !== "0" && [...s].every(c => c === s[0]), va(t, s) { const z = s[t.d - 1]; if (z === "0") return 0; let n = 0; for (let i = t.d - 1; i >= 0 && s[i] === z; i--) n++; return n / t.d; } });

  /* ---------- Deslizante ---------- */
  // Al volver a salir, el dibujo viene volteado respecto a la última vez. En c.vis queda, por cada uno, cómo salió: 0, 1 o un punto si todavía no
  const otroLado = (c, k, i, N, az) => { const o = c.vis || {}, L = [...String(o[k] || "").slice(0, N).padEnd(N, ".")]; L[i] = String(L[i] === "." ? az(2) : 1 - L[i]); o[k] = L.join(""); return +L[i]; };
  const DIB = 50; // cuántos dibujos hay para armar: son los de app/dibujos.js
  const desliza = rompe({ cfg: { m: "sala", l: 4, im: 0 }, ops: { l: [3, 4, 5], im: [0, 1] }, min: c => ({ 3: 6, 4: 12, 5: 18 })[c.l], igual: (a, b) => a.join() === b.join(), ini: t => t.s,
    arma(c, az) { const n = c.l, N = n * n; let s; do { s = mez(Array.from({ length: N - 1 }, (_, i) => i + 1), az); let v = 0; for (let a = 0; a < N - 1; a++) for (let b = a + 1; b < N - 1; b++) if (s[a] > s[b]) v++; if (v % 2) [s[0], s[1]] = [s[1], s[0]]; s.push(0); } while (s.filter((v, i) => v === i + 1).length > n - 2); return [{ t: { l: n, s, im: c.im ? 1 + saca(c, "d", DIB, az) : 0 } }]; }, // con el hueco en la esquina, solo la mitad de los desórdenes se pueden arreglar
    pon(t, s, m) { if (!/^\d{1,2}$/.test(m)) return null; const n = t.l, i = +m, z = s.indexOf(0); if (i >= s.length || i === z) return null; const d = (i / n | 0) === (z / n | 0) ? i > z ? 1 : -1 : i % n === z % n ? i > z ? n : -n : 0; if (!d) return null; const r = s.slice(), L = []; for (let k = z; k !== i; k += d) { r[k] = r[k + d]; L.push([k + d, k]); } r[i] = 0; return [r, { L }]; }, // se mueven juntas todas las que están entre la que se toca y el hueco
    lista: (t, s) => s.every((v, i) => v === (i + 1) % s.length), va: (t, s) => s.filter((v, i) => v && v === i + 1).length / (s.length - 1) });

  /* ---------- Nonogramas ---------- */
  // Las pistas dicen cuántas casillas seguidas van pintadas en cada fila y columna. Los dibujos están en tableros.js y ninguno pide adivinar
  // Cada casilla del tablero es una letra: 0 vacía, 2 descartada, 1 pintada y, a color, de 3 en adelante, uno por cada color de t.C. Una pista a color lleva su color en las centenas: 203 son tres seguidas del segundo. Dos bloques de distinto color pueden ir pegados
  const nn = {
    pista: a => { const r = []; let n = 0, c = "0"; for (const z of a + "0") { const q = z === "2" ? "0" : z; if (q !== c) { if (c !== "0") r.push(n + (c > 2 ? (c - 2) * 100 : 0)); n = 0; c = q; } n++; } return r; }, linea: (s, n, q) => { let r = ""; for (let k = 0; k < n; k++) r += s[q < n ? q * n + k : k * n + q - n]; return r; }, // las líneas: primero las filas y después las columnas
    lee(l, i, esp) { const [nm, c, h] = TAB.NO[l][i].split("|"), w = Math.ceil(l / 4); let r = ""; for (let y = 0; y < l; y++) { const f = parseInt(h.slice(y * w, y * w + w), 16).toString(2).padStart(l, "0"); r += esp ? [...f].reverse().join("") : f; } return { nm, c: "#" + c, r }; },
    // A color se pinta todo lo que no es fondo. Los tonos parecidos se juntan en uno (U y C, en pixeles.js), y van primero los que más se usan
    pix: () => typeof module !== "undefined" ? require("./pixeles") : window.TTPIX, sirve: l => [...nn.pix().C[l]].flatMap((q, i) => q === "-" ? [] : [i]),
    color(l, i, esp) { const X = nn.pix(), [nm, , R] = X[l][i].split("|"), K = new Set(R), m = Object.fromEntries(X.U[+X.C[l][i] || 0].split(" ").filter(([a, b]) => K.has(a) && (K.has(b) || X.U[0].includes(a + b))).map(z => [z[0], z[1]])), F = R.split(" ").map(r => [...r].map(c => m[c] || c)), n = {}; F.flat().forEach(c => { if (c !== ".") n[c] = (n[c] || 0) + 1; }); const O = Object.keys(n).sort((a, b) => n[b] - n[a]); if (esp) F.forEach(r => r.reverse()); const L = F.flat(); return { nm, C: O.map(c => X.P[c]), r: L.map(c => c === "." ? 0 : 3 + O.indexOf(c)).join("") }; },
    tab(l, i, esp, co) { const d = co ? nn.color(l, i, esp) : nn.lee(l, i, esp); return { t: { l, P: Array.from({ length: 2 * l }, (_, q) => nn.pista(nn.linea(d.r, l, q))), ...(co ? { C: d.C } : {}) }, sol: d }; }, ok: (t, s, q) => nn.pista(nn.linea(s, t.l, q)).join() === t.P[q].join(), hechas: (t, s) => t.P.filter((_, q) => nn.ok(t, s, q)).length
  };
  const nono = rompe({ cfg: { m: "sala", l: 10, co: 0 }, ops: { l: [5, 10, 15], co: [0, 1] }, min: c => ({ 5: 6, 10: 12, 15: 25 })[c.l] + (c.co ? 4 : 0), arma: (c, az, solo) => varios(c.l === 5 && !solo ? SERIE : 1, () => { const S = c.co ? nn.sirve(c.l) : null, k = (c.co ? "c" : "") + c.l, N = S ? S.length : TAB.NO[c.l].length, q = saca(c, k, N, az), i = S ? S[q] : q; return [i, nn.tab(c.l, i, otroLado(c, "v" + k, q, N, az), c.co)]; }),
    deDia(n) { const w = Math.floor((n + 3) / 7), d = ((n + 3) % 7 + 7) % 7, l = d === 6 ? 15 : 10, k = d === 6 ? w : w * 6 + d, ya = n >= 20820, N = ya ? TAB.NO[l].length : { 10: 47, 15: 23 }[l]; return { ...nn.tab(l, (k * (l === 10 ? 11 : ya ? 7 : 5) % N + N) % N, Math.floor(k / N) % 2), cf: { l, co: 0 } }; }, // los domingos sale uno grande. No se repite ninguno hasta que pasan todos, y después salen al revés. Hasta el 1 de enero de 2027 había 47 y 23: con la cuenta de entonces, a nadie le cambia el dibujo a medio día. El multiplicador no puede compartir divisores con la cantidad de dibujos, o alguno no saldría nunca
    ini: t => "0".repeat(t.l * t.l), pon(t, s, m) { if (!/^\d(,\d{1,3}){1,15}$/.test(m)) return null; const [v, ...L] = m.split(","); if (t.C ? v === "1" || v > t.C.length + 2 : v > 2) return null; const r = [...s], C = []; for (const q of L) { const i = +q; if (i >= r.length) return null; if (r[i] !== v) { r[i] = v; C.push(i); } } if (!C.length) return null; const z = r.join(""), li = [...new Set(C.flatMap(i => [i / t.l | 0, t.l + i % t.l]))].filter(q => t.P[q].length && nn.ok(t, z, q) && !nn.ok(t, s, q)); return [z, { C, v: +v, li }]; },
    lista: (t, s) => t.P.every((_, q) => nn.ok(t, s, q)), va: (t, s) => { const a = t.P.filter(p => !p.length).length; return Math.max(0, nn.hechas(t, s) - a) / (2 * t.l - a); } });

  /* ---------- Atasco ---------- */
  // Un estacionamiento de 6 por 6. El estado dice dónde empieza cada auto; el primero es el taxi, que sale por la derecha de su fila
  const at = { memo: {}, autos: g => at.memo[g] = at.memo[g] || [...new Set(g.replace(/\./g, ""))].sort().map(c => { const L = [...g].flatMap((x, i) => x === c ? [i] : []), v = L[1] - L[0] === 6; return { v, n: L.length, f: v ? L[0] % 6 : L[0] / 6 | 0, p: v ? L[0] / 6 | 0 : L[0] % 6 }; }),
    libre(t, s) { const o = Array(36).fill(-1); at.autos(t.g).forEach((a, i) => { for (let q = 0; q < a.n; q++) o[a.v ? (s[i] + q) * 6 + a.f : a.f * 6 + s[i] + q] = i; }); return o; }, rango(t, s, i) { const o = at.libre(t, s), a = at.autos(t.g)[i], c = z => a.v ? z * 6 + a.f : a.f * 6 + z; let b = s[i], e = s[i]; while (b > 0 && o[c(b - 1)] < 0) b--; while (e + a.n < 6 && o[c(e + a.n)] < 0) e++; return [b, e]; },
    alto: g => Array.from({ length: 6 }, (_, y) => g.slice(30 - y * 6, 36 - y * 6)).join(""), lee(q, esp) { const [m, g] = q.split(" "); return { g: esp ? at.alto(g) : g, mi: +m, f: esp ? 3 : 2 }; },
    sale(t, s0) { const A = at.autos(t.g); s0 = s0 || A.map(a => a.p); const V = new Map([[s0.join(""), null]]), Q = [s0]; for (let q = 0; q < Q.length; q++) { const s = Q[q], k = s.join(""); if (s[0] === 4) { const L = []; let z = k; while (V.get(z)) { const [m, a] = V.get(z); L.unshift(m); z = a; } return L; } for (let i = 0; i < A.length; i++) { const [b, e] = at.rango(t, s, i); for (let p = b; p <= e; p++) if (p !== s[i]) { const r = s.slice(); r[i] = p; const c = r.join(""); if (!V.has(c)) { V.set(c, [String.fromCharCode(65 + i) + p, k]); Q.push(r); } } } } return null; } }; // el camino más corto, para mostrar cómo se salía
  const atasco = rompe({ cfg: { m: "sala", nv: 1 }, ops: { nv: [1, 2, 3] }, min: c => [0, 8, 14, 22][c.nv], igual: (a, b) => a.join() === b.join(), arma: (c, az, solo) => varios(solo ? 1 : SERIE, () => { const i = az(TAB.AT[c.nv].length); return [i, { t: at.lee(TAB.AT[c.nv][i], az(2)) }]; }), ini: t => at.autos(t.g).map(a => a.p),
    pon(t, s, m) { if (!/^[A-Z][0-5]$/.test(m)) return null; const i = m.charCodeAt(0) - 65, p = +m[1]; if (i >= s.length || s[i] === p) return null; const [b, e] = at.rango(t, s, i); if (p < b || p > e) return null; const r = s.slice(); r[i] = p; return [r, { i, de: s[i], al: p }]; }, lista: (t, s) => s[0] === 4, va: () => 0 });

  /* ---------- Conecta colores ---------- */
  // Cada color une sus dos puntos sin cruzarse con otro, y entre todos llenan el tablero. El estado es el camino de cada color; uno que pasa por encima de otro lo corta
  const co = {
    lee(l, i, g) { const gi = q => { let y = q / l | 0, x = q % l; if (g & 1) x = l - 1 - x; if (g & 2) y = l - 1 - y; if (g & 4) [x, y] = [y, x]; return y * l + x; }; return TAB.CO[l][i].split(",").map(c => { const [a, D] = c.split(":"), L = [+a]; for (const d of D) L.push(L[L.length - 1] + { u: -l, r: 1, d: l, l: -1 }[d]); return L.map(gi); }); },
    tab(l, i, g, az) { const S = mez(co.lee(l, i, g), az); return { t: { l, p: S.map(c => [c[0], c[c.length - 1]]) }, sol: S }; }, une: (t, s, c) => s[c].length > 1 && t.p[c].includes(s[c][0]) && t.p[c].includes(s[c][s[c].length - 1]), junto: (l, a, b) => Math.abs(a - b) === l || Math.abs(a - b) === 1 && (a / l | 0) === (b / l | 0)
  };
  const conecta = rompe({ cfg: { m: "sala", l: 6 }, ops: { l: [5, 6, 7, 8] }, min: c => ({ 5: 6, 6: 8, 7: 12, 8: 16 })[c.l], igual: (a, b) => JSON.stringify(a) === JSON.stringify(b), arma: (c, az, solo) => varios(solo ? 1 : SERIE, () => { const i = az(TAB.CO[c.l].length); return [i, co.tab(c.l, i, az(8), az)]; }), ini: t => t.p.map(() => []),
    deDia(n) { const d = ((n + 3) % 7 + 7) % 7, l = d === 6 ? 8 : 7, N = TAB.CO[l].length, k = d === 6 ? Math.floor((n + 3) / 7) : n; return { ...co.tab(l, (k * 7 % N + N) % N, Math.floor(k / N) & 7, suerte(n * 5003 + 17)), cf: { l } }; }, // los domingos, uno más grande
    pon(t, s, m) {
      if (!/^\d{1,2}(,\d{1,2})*$/.test(m)) return null; const [c, ...L] = m.split(",").map(Number), P = t.p[c], l = t.l; if (!P || L.length > l * l || new Set(L).size !== L.length) return null; if (L.length < 2) return s[c].length ? [s.map((q, i) => i === c ? [] : q), { c, L: [], cor: [], une: 0 }] : null; if (L.join() === s[c].join()) return null;
      if (!P.includes(L[0])) return null; for (let i = 0; i < L.length; i++) { if (L[i] >= l * l || i && !co.junto(l, L[i - 1], L[i])) return null; if (i && P.includes(L[i]) && i < L.length - 1) return null; if (t.p.some((p, q) => q !== c && p.includes(L[i]))) return null; }
      const S = new Set(L), cor = [], r = s.map((q, i) => { if (i === c) return L; const k = q.findIndex(z => S.has(z)); if (k < 0) return q; cor.push(i); return k < 2 ? [] : q.slice(0, k); }); return [r, { c, L, cor, une: co.une(t, r, c) ? 1 : 0 }];
    }, llenas: s => s.reduce((n, q) => n + q.length, 0), lista: (t, s) => s.reduce((n, q) => n + q.length, 0) === t.l * t.l && s.every((_, c) => co.une(t, s, c)), va: (t, s) => s.filter((_, c) => co.une(t, s, c)).length / s.length * .95 });

  /* ---------- Ordenar colores ---------- */
  // Tubos de cuatro bolitas. Una se pasa a un tubo vacío o encima de otra de su color, y las iguales que están juntas pasan juntas. Todo tablero que sale se puede resolver
  const TUC = 4, tb = {
    gru: q => { let n = 0; while (n < q.length && q[q.length - 1 - n] === q[q.length - 1]) n++; return n; }, lleno: q => q.length === TUC && tb.gru(q) === TUC, puede: (s, a, b) => a !== b && s[a] && s[b] != null && s[a].length > 0 && s[b].length < TUC && !tb.lleno(s[a]) && (!s[b].length || s[b][s[b].length - 1] === s[a][s[a].length - 1]), pasa(s, a, b) { const n = Math.min(tb.gru(s[a]), TUC - s[b].length), r = s.slice(); r[b] = s[b] + s[a].slice(-n); r[a] = s[a].slice(0, -n); return [r, n]; }, fin: s => s.every(q => !q.length || tb.lleno(q)),
    util: (s, a, b) => tb.puede(s, a, b) && !(!s[b].length && tb.gru(s[a]) === s[a].length), // pasar un tubo de un solo color a uno vacío no sirve de nada
    sale(s, tope = 6000) { const V = new Set(), C = []; let n = 0; const va = s => { if (tb.fin(s)) return true; const k = s.slice().sort().join("|"); if (V.has(k) || n++ > tope) return false; V.add(k); const M = []; for (let a = 0; a < s.length; a++) { let vac = 0; for (let b = 0; b < s.length; b++) if (tb.util(s, a, b)) { if (!s[b].length && vac++) continue; const g = tb.gru(s[a]); M.push([s[b].length ? g + s[b].length <= TUC ? 3 + tb.gru(s[b]) : 1 : 0, a, b]); } } M.sort((x, y) => y[0] - x[0]); for (const [, a, b] of M) { C.push([a, b]); if (va(tb.pasa(s, a, b)[0])) return true; C.pop(); } return false; }; return va(s) ? C : null; },
    NIV: [null, 5, 7, 9]
  };
  const tubos = rompe({ cfg: { m: "sala", nv: 1 }, ops: { nv: [1, 2, 3] }, min: c => [0, 8, 12, 16][c.nv], igual: (a, b) => a.join() === b.join(), ini: t => t.t, arma: (c, az, solo) => Array.from({ length: solo ? 1 : SERIE }, () => { const k = tb.NIV[c.nv]; for (; ;) { const L = mez([..."abcdefghi".slice(0, k).repeat(TUC)], az), t = [...Array.from({ length: k }, (_, i) => L.slice(i * TUC, i * TUC + TUC).join("")), "", ""]; if (t.some(q => q && tb.gru(q) > 2)) continue; const C = tb.sale(t); if (C) return { t: { t, c: k } }; } }),
    pon(t, s, m) { const q = /^(\d{1,2}),(\d{1,2})$/.exec(m); if (!q) return null; const a = +q[1], b = +q[2]; if (a >= s.length || b >= s.length || !tb.puede(s, a, b)) return null; const [r, n] = tb.pasa(s, a, b); return [r, { de: a, al: b, c: s[a][s[a].length - 1], q0: n, lleno: tb.lleno(r[b]) ? 1 : 0 }]; }, lista: (t, s) => tb.fin(s), va: (t, s) => s.filter(tb.lleno).length / t.c });

  Object.assign(M0, { cajas, agua, minas, fusion, simon, muros, subasta, verdades, tutti, hanoi, desliza, nono, atasco, conecta, tubos }); Object.assign(M0.U, { cj, ag, ABC, bm, fu, mu, tf, pi, nn, at, co, tb });
})();

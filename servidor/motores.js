// Reglas de los juegos de mesa de Te Toca. El mismo archivo manda en el celular y en el servidor de las salas.
// Cada juego: crear, mover (devuelve un error o nada), solo (lo que haría la app), ver (lo que puede ver cada quien), salir, quien (a quién se espera), auto y tic (pasos con reloj).
const MO = (() => {
  const mez = (a, az) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = az(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uno = (a, az) => a[az(a.length)], quita = (a, x) => { const i = a.indexOf(x); return i < 0 ? a : [...a.slice(0, i), ...a.slice(i + 1)]; };
  const sig = (L, id, ok = () => true) => { let k = L.indexOf(id); for (let q = 0; q < L.length; q++) { k = (k + 1) % L.length; if (ok(L[k])) return L[k]; } return null; };
  const ev = (g, k, id, o) => g.ev = { n: (g.ev ? g.ev.n : 0) + 1, k, id, ...o };
  const base = { cfg: {}, ops: {}, quien: g => g.turno == null || g.fin ? [] : [g.turno], auto: () => 0, tic() {}, clave: g => String(g.ev.n), vivos: g => g.orden, abierto: false };
  const R = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], S = ["h", "s", "d", "c"], num = c => R.indexOf(c.slice(0, -1)), palo = c => c.slice(-1), val = c => c.slice(0, -1), baraja = () => S.flatMap(s => R.map(r => r + s));

  /* ================= 8 locos ================= */
  const ESP = ["2", "8", "J", "Q", "K"]; // no se puede terminar con una de estas
  // Espejo y escalera: reglas opcionales (cfg.ee) que se acuerdan antes de empezar. Salen varias cartas en un turno y ninguna hace su efecto
  // Espejo: dos o más del mismo número, en el orden que quiera quien las tira. Escalera: tres o más del mismo palo, de menor a mayor; el as va antes del 2 o después de la K
  const pega = (a, b) => palo(a) === palo(b) && (num(b) === num(a) + 1 || val(a) === "K" && val(b) === "A"), varias = L => L.length > 1 && L.every(c => val(c) === val(L[0])) ? "espejo" : L.length > 2 && L.every((c, i) => !i || pega(L[i - 1], c) && (val(c) !== "A" || i === L.length - 1)) ? "escalera" : null;
  const subida = (M, c) => { const l = [c]; for (let k; l.length < 14 && (l.length < 2 || val(l.at(-1)) !== "A") && (k = M.find(o => pega(l.at(-1), o)));) l.push(k); return l; }; // la escalera más larga que empieza en esa carta
  const locos = { ...base, min: 2, max: 8, cfg: { ee: 0 }, ops: { ee: [0, 1] },
    crear(ids, cfg, az) {
      const g = { orden: [...ids], man: {}, turno: null, pend: 0, robo: null, fin: null, ee: cfg && cfg.ee ? 1 : 0 }; let m = mez(ids.length > 5 ? [...baraja(), ...baraja()] : baraja(), az); ids.forEach(i => g.man[i] = m.splice(0, 7));
      const k = m.findIndex(c => !ESP.includes(val(c))); g.pila = m.splice(k, 1); g.mazo = m; g.palo = palo(g.pila[0]); g.turno = uno(ids, az); ev(g, "abre", g.turno, { c: g.pila[0] }); return g;
    },
    top: g => g.pila.at(-1),
    vale(g, c) { const v = val(c), t = val(this.top(g)); return g.pend ? v === "Q" || v === "K" : v === "8" || palo(c) === g.palo || v === t; },
    puede(g, id) { return g.turno === id && !g.fin ? [...new Set(g.man[id])].filter(c => this.vale(g, c) && (!g.robo || c === g.robo)) : []; },
    saca(g, id, n, az) { const l = []; for (let i = 0; i < n; i++) { if (!g.mazo.length && g.pila.length > 1) { const t = g.pila.pop(); g.mazo = mez(g.pila, az); g.pila = [t]; } if (!g.mazo.length) break; const c = g.mazo.pop(); g.man[id].push(c); l.push(c); } return l; },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (g.turno !== id) return "noturno"; const P = this.puede(g, id);
      if (x.a === "tirar" && x.L != null) { // espejo o escalera
        const L = x.L; if (!g.ee || !Array.isArray(L) || L.length > 14) return "mal"; let q = g.man[id]; for (const c of L) { if (!q.includes(c)) return "mal"; q = quita(q, c); } const m = varias(L); if (!m) return "novarias"; if (g.pend) return "solauna"; if (!P.includes(L[0])) return "primera";
        const c = L.at(-1), e = ev(g, "tira", id, { c, L: [...L], m }); g.man[id] = q; g.pila.push(...L); g.palo = palo(c); g.robo = null;
        if (!q.length) { const l = ESP.includes(val(c)) ? this.saca(g, id, 1, az) : []; if (!l.length) { g.fin = { g: [id] }; g.turno = null; return; } e.esp = 1; e.l = l; } g.turno = sig(g.orden, id); return;
      }
      if (x.a === "tirar") {
        if (!g.man[id].includes(x.c)) return "mal"; if (!P.includes(x.c)) return g.pend ? "defiende" : "novale"; const v = val(x.c); if (v === "8" && !S.includes(x.p)) return "palo";
        g.man[id] = quita(g.man[id], x.c); g.pila.push(x.c); g.palo = v === "8" ? x.p : palo(x.c); g.robo = null; const e = ev(g, "tira", id, { c: x.c }); if (v === "8") e.p = x.p;
        if (!g.man[id].length) { const l = ESP.includes(v) ? this.saca(g, id, 1, az) : []; if (!l.length) { g.fin = { g: [id] }; g.turno = null; return; } e.esp = 1; e.l = l; } // última carta especial: no gana, roba otra y la carta hace su efecto
        if (v === "J") { e.otra = 1; return; } let s = sig(g.orden, id); if (v === "2") { e.bloq = s; s = sig(g.orden, s); } if (v === "Q" || v === "K") { g.pend += v === "Q" ? 2 : 3; e.pend = g.pend; } g.turno = s; return;
      }
      if (x.a === "robar") {
        if (g.pend) { const l = this.saca(g, id, g.pend, az); ev(g, "castigo", id, { q: l.length, l }); g.pend = 0; g.turno = sig(g.orden, id); return; }
        if (g.robo) return "yarobo"; if (P.length) return "tienes"; const l = this.saca(g, id, 1, az), c = l[0]; ev(g, "roba", id, { l, q: l.length }); if (c && this.vale(g, c)) { g.robo = c; g.ev.sirve = 1; } else g.turno = sig(g.orden, id); return;
      }
      if (x.a === "pasar") { if (!g.robo) return "mal"; g.robo = null; ev(g, "pasa", id); g.turno = sig(g.orden, id); return; }
      return "mal";
    },
    combos(g, id) { // todo lo que podría tirar junto
      if (!g.ee || g.pend) return []; const M = g.man[id], r = []; for (const c of this.puede(g, id)) { const o = quita(M, c), i = o.filter(k => val(k) === val(c)), s = subida(M, c); if (i.length) for (const u of new Set(i)) r.push([c, ...quita(i, u), u]); for (let n = 3; n <= s.length; n++) r.push(s.slice(0, n)); } return r;
    },
    solo(g, id, az) {
      const P = this.puede(g, id); if (!P.length) return this.mover(g, id, { a: "robar" }, az); if (g.robo && val(g.robo) === "J" && !g.mazo.length && g.pila.length < 3) return this.mover(g, id, { a: "pasar" }, az); /* sin mazo, tirar y recoger la misma J no acabaría nunca */ const n = {}; g.man[id].forEach(c => { if (val(c) !== "8") n[palo(c)] = (n[palo(c)] || 0) + 1; });
      const s = sig(g.orden, id), peligro = g.man[s].length < 3, nota = c => { const v = val(c); return (v === "8" ? -6 : 0) + (v === "J" ? g.man[id].some(o => o !== c && palo(o) === palo(c)) ? 5 : 1 : 0) + ("QK2".includes(v) ? peligro ? 8 : 1 : 0) + (n[palo(c)] || 0) * .5 + (v === "K" ? .3 : 0) - (g.man[id].length === 2 && ESP.includes(val(g.man[id].find(o => o !== c) || c)) ? 12 : 0); };
      const c = P.sort((a, b) => nota(b) - nota(a))[0], J = this.combos(g, id).map(L => { const q = L.reduce(quita, g.man[id]); return [L, (L.length - 1) * 4 + q.filter(k => palo(k) === palo(L.at(-1))).length * .5 - (q.length === 1 && ESP.includes(val(q[0])) ? 9 : 0) - (!q.length && ESP.includes(val(L.at(-1))) ? 5 : 0)]; }).sort((a, b) => b[1] - a[1])[0];
      if (J && J[1] > nota(c)) return this.mover(g, id, { a: "tirar", L: J[0] }, az); return this.mover(g, id, { a: "tirar", c, p: Object.keys(n).sort((a, b) => n[b] - n[a])[0] || uno(S, az) }, az);
    },
    salir(g, id, az) { const m = g.man[id], t = g.turno === id ? sig(g.orden, id) : g.turno; if (g.turno === id) g.robo = null; delete g.man[id]; g.orden = g.orden.filter(i => i !== id); g.mazo = [...mez(m, az), ...g.mazo]; g.turno = t; ev(g, "sale", id); },
    ver(g, id) { const { l, ...e } = g.ev, yo = e.id === id, m = g.man[id]; return { turno: g.turno, orden: g.orden, mano: m ? [...m].sort((a, b) => S.indexOf(palo(a)) - S.indexOf(palo(b)) || num(a) - num(b)) : null, cu: Object.fromEntries(g.orden.map(i => [i, g.man[i].length])), top: this.top(g), palo: g.palo, pend: g.pend, ee: g.ee ? 1 : 0, robo: g.turno === id ? g.robo : null, mz: g.mazo.length, ev: yo && l ? { ...e, l } : e, puede: m ? this.puede(g, id) : [], fin: g.fin }; }
  };

  /* ================= Ve a pescar ================= */
  // sab: lo que se dijo en voz alta (quien pidió un número tiene al menos uno). no: lo que alguien contestó que no tiene, hasta que vuelva a recibir una carta. Con eso piensa la app: no mira ninguna mano
  const pesca = { ...base, min: 2, max: 6,
    crear(ids, cfg, az) {
      const g = { orden: [...ids], man: {}, gr: {}, sab: {}, no: {}, turno: uno(ids, az), fin: null }, m = mez(baraja(), az); ids.forEach(i => { g.man[i] = m.splice(0, ids.length > 3 ? 5 : 7); g.gr[i] = []; g.sab[i] = {}; g.no[i] = {}; }); g.mazo = m;
      const e = ev(g, "abre", g.turno); ids.forEach(i => this.junta(g, i, e)); ids.forEach(i => this.repone(g, i, e)); return g;
    },
    junta(g, id, e) { for (const r of R) if (g.man[id].filter(c => val(c) === r).length === 4) { g.man[id] = g.man[id].filter(c => val(c) !== r); g.gr[id].push(r); (e.gr = e.gr || []).push([id, r]); g.orden.forEach(i => { delete g.sab[i][r]; delete g.no[i][r]; }); } },
    repone(g, id, e) { if (g.man[id].length || !g.mazo.length) return; const c = g.mazo.pop(); g.man[id] = [c]; g.no[id] = {}; (e.rep = e.rep || []).push([id, c]); }, // nadie se queda sin cartas mientras haya en el mar
    con: g => i => g.man[i].length > 0,
    sigue(g, id) { g.turno = g.man[id].length ? id : sig(g.orden, id, this.con(g)); if (g.turno == null) { const m = Math.max(...g.orden.map(i => g.gr[i].length)); g.fin = { g: g.orden.filter(i => g.gr[i].length === m) }; } },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (g.turno !== id) return "noturno"; if (x.a !== "pide" || !R.includes(x.v)) return "mal"; if (!g.man[id].some(c => val(c) === x.v)) return "sinese"; if (x.de === id || !g.orden.includes(x.de)) return "mal"; if (!g.man[x.de].length) return "sincartas";
      const d = x.de, q = g.man[d].filter(c => val(c) === x.v), e = ev(g, "pide", id, { de: d, v: x.v, q }); g.sab[id][x.v] = 1; delete g.sab[d][x.v]; g.no[d][x.v] = 1;
      if (q.length) { g.man[d] = g.man[d].filter(c => val(c) !== x.v); g.man[id] = [...g.man[id], ...q]; this.junta(g, id, e); this.repone(g, d, e); this.repone(g, id, e); return this.sigue(g, id); }
      const c = g.mazo.pop(); if (c) { g.man[id] = [...g.man[id], c]; g.no[id] = {}; e.c = c; if (val(c) === x.v) e.suerte = 1; this.junta(g, id, e); this.repone(g, id, e); } else e.seco = 1;
      this.sigue(g, e.suerte ? id : sig(g.orden, id, this.con(g)) || id);
    },
    solo(g, id, az) {
      const n = {}, F = []; g.man[id].forEach(c => n[val(c)] = (n[val(c)] || 0) + 1);
      for (const d of g.orden) if (d !== id && g.man[d].length) for (const v in n) F.push([d, v, (g.sab[d][v] && az(10) < 8 ? 20 : g.no[d][v] ? -8 : 0) + n[v] * 1.5 + g.man[d].length * .15 + az(30) / 10]); // a veces se le olvida algo, como a cualquiera
      const [d, v] = F.sort((a, b) => b[2] - a[2])[0]; return this.mover(g, id, { a: "pide", de: d, v }, az);
    },
    salir(g, id, az) { const t = g.turno === id ? sig(g.orden, id) : g.turno; g.mazo = mez([...g.mazo, ...g.man[id]], az); ["man", "gr", "sab", "no"].forEach(k => delete g[k][id]); g.orden = g.orden.filter(i => i !== id); const e = ev(g, "sale", id); g.orden.forEach(i => this.repone(g, i, e)); if (g.orden.length) this.sigue(g, t); },
    ver(g, id) { const { c, rep, ...e } = g.ev, m = g.man[id]; if (c) { e.saca = 1; if (e.suerte || e.id === id) e.c = c; } if (rep) e.rep = rep.map(([i, k]) => i === id ? [i, k] : [i]); return { turno: g.turno, orden: g.orden, mano: m ? [...m].sort((a, b) => num(a) - num(b) || S.indexOf(palo(a)) - S.indexOf(palo(b))) : null, cu: Object.fromEntries(g.orden.map(i => [i, g.man[i].length])), gr: g.gr, mz: g.mazo.length, ev: e, fin: g.fin }; }
  };

  /* ================= Casino ================= */
  // La mesa tiene cartas sueltas (me) y construcciones (bu): montones que solo se llevan con su número. Una construcción sencilla es un solo grupo que suma v; una doble (m) tiene varios y ya no cambia de número
  const cas = (() => {
    const nu = c => num(c) + 1, fig = c => num(c) > 9, val2 = c => (c === "10d" ? 2 : 0) + (c === "2s" ? 1 : 0) + (val(c) === "A" ? 1 : 0), vale = c => .35 + (palo(c) === "s" ? .2 : 0) + val2(c); // vale: cuánto aporta llevarse esa carta, en puntos
    const parte = (L, t) => { if (!L.length) return true; const [a, ...r] = L; if (a > t) return false; const busca = (k, q, d) => { if (!q) return parte(d, t); for (let i = k; i < r.length; i++) if (r[i] <= q && busca(i + 1, q - r[i], d.filter(x => x !== i))) return true; return false; }; return (function f(k, q, us) { if (!q) return parte(r.filter((_, i) => !us.includes(i)), t); for (let i = k; i < r.length; i++) if (r[i] <= q && f(i + 1, q - r[i], [...us, i])) return true; return false; })(0, t - a, []); }; // ¿se pueden repartir todas en grupos que sumen t?
    const bus = (g, ids) => ids.map(i => g.bu.find(b => b.i === i)), uni = L => new Set(L).size === L.length, bien = (g, x) => Array.isArray(x.m) && Array.isArray(x.b) && uni(x.m) && uni(x.b) && x.m.every(c => g.me.includes(c)) && x.b.every(i => g.bu.some(b => b.i === i)) && x.m.length + x.b.length > 0;
    // Quien tiene una construcción en la mesa no puede quedarse sin la carta que la recoge
    const cuida = (g, id, M, c, fuera) => { const q = quita(M, c); return g.bu.every(b => b.o !== id || fuera.includes(b.i) || q.some(k => nu(k) === b.v && !fig(k))); };
    const lleva = (g, id, M, x) => { const { c, m, b } = x; if (!bien(g, x)) return "mal"; if (fig(c)) { if (b.length || m.length !== 1 || val(m[0]) !== val(c)) return "figura"; } else { const v = nu(c); if (m.some(fig) || !parte(m.map(nu).sort((p, q) => q - p), v) || bus(g, b).some(k => k.v !== v)) return "nosuma"; } return cuida(g, id, M, c, b) ? null : "cuida"; };
    // Los números que se pueden construir con esa carta y lo elegido de la mesa. La carta de la mano siempre entra en uno de los grupos
    const arma = (g, id, M, x) => {
      const { c, m, b } = x; if (!bien(g, x) || fig(c) || m.some(fig)) return []; const q = quita(M, c), B = bus(g, b), r = [];
      for (const t of new Set(q.filter(k => !fig(k)).map(nu))) { const o = B.filter(k => k.v !== t), L = m.map(nu); if (!cuida(g, id, M, c, b)) continue; if (o.length > 1) continue; if (o.length) { if (o[0].m || o[0].v + nu(c) !== t || !parte(L.sort((p, z) => z - p), t)) continue; } else if (!parte([...L, nu(c)].sort((p, z) => z - p), t)) continue; r.push(t); } return r.sort((p, z) => p - z);
    };
    // Todos los grupos de cartas sueltas que suman v
    const sumas = (L, v) => { const r = []; (function f(k, q, us) { if (!q) return r.push(us); for (let i = k; i < L.length; i++) { const n = nu(L[i]); if (!fig(L[i]) && n <= q) f(i + 1, q - n, [...us, L[i]]); } })(0, v, []); return r; };
    const junta = (G, nota) => { let me = [], mx = -1; const f = (k, us, s) => { if (s > mx) { mx = s; me = us; } for (let i = k; i < G.length; i++) if (!G[i].some(c => us.includes(c))) f(i + 1, [...us, ...G[i]], s + G[i].reduce((a, c) => a + nota(c), 0)); }; f(0, [], 0); return me; };
    const mejor = (g, id, M, c) => { // lo más que se puede llevar con esa carta
      let x; if (fig(c)) { const L = g.me.filter(k => val(k) === val(c)).sort((a, b) => vale(b) - vale(a)); if (!L.length) return null; x = { c, m: [L[0]], b: [] }; } else { const v = nu(c), b = g.bu.filter(k => k.v === v).map(k => k.i), S1 = sumas(g.me, v); x = { c, m: junta(S1.length > 24 ? S1.sort((p, q) => q.length - p.length).slice(0, 24) : S1, vale), b }; if (!x.m.length && !b.length) return null; } return lleva(g, id, M, x) ? null : x;
    };
    return { nu, fig, vale, val2, parte, lleva, arma, sumas, mejor };
  })();
  const casino = { ...base, min: 2, max: 4, despide: 7500, /* en sala, lo que se queda la cuenta antes del final */ cfg: { p: 21, k: 1 }, ops: { p: [1, 11, 21], k: [0, 1] },
    crear(ids, cfg, az) { const g = { orden: [...ids], pt: Object.fromEntries(ids.map(i => [i, 0])), meta: cfg && this.ops.p.includes(cfg.p) ? cfg.p : 21, k: cfg && cfg.k === 0 ? 0 : 1, fin: null, r: 0, da: az(ids.length) }; this.ronda(g, az); return g; },
    ronda(g, az) { // el reparto pasa al siguiente en cada ronda, y empieza quien está después de quien reparte
      g.r++; g.fase = "juego"; g.cta = null; g.mazo = mez(baraja(), az); g.man = {}; g.lle = {}; g.esc = {}; g.bu = []; g.nb = 0; g.ult = null; g.orden.forEach(i => { g.lle[i] = []; g.esc[i] = 0; }); g.me = g.mazo.splice(0, 4); this.reparte(g); g.da = (g.da + 1) % g.orden.length; g.turno = g.orden[g.da]; ev(g, "abre", g.turno, { r: g.r });
    },
    // cuatro a cada uno. Si alguien salió de la sala, sus cartas volvieron al mazo y el último reparto puede ser de menos, pero siempre parejo
    reparte(g) { const n = Math.min(4, Math.floor(g.mazo.length / g.orden.length)); g.orden.forEach(i => { g.man[i] = g.mazo.splice(0, n); }); }, hay: g => g.mazo.length >= g.orden.length,
    quien: g => g.fin || g.fase !== "juego" ? [] : [g.turno], auto: g => g.fin ? 0 : g.fase === "cuenta" ? 16000 : 0, tic(g, az) { if (g.fase === "cuenta") this.ronda(g, az); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (x.a === "seguir") { if (g.fase !== "cuenta") return "mal"; this.ronda(g, az); return; } if (g.fase !== "juego") return "tarde"; if (g.turno !== id) return "noturno"; const M = g.man[id], c = x.c; if (!M.includes(c)) return "mal"; let e;
      if (x.a === "deja") { if (g.bu.some(b => b.o === id)) return "tuya"; g.man[id] = quita(M, c); g.me = [...g.me, c]; e = ev(g, "deja", id, { c }); }
      else if (x.a === "lleva") {
        const er = cas.lleva(g, id, M, x); if (er) return er; const B = g.bu.filter(b => x.b.includes(b.i)); g.man[id] = quita(M, c); g.me = g.me.filter(k => !x.m.includes(k)); g.bu = g.bu.filter(b => !x.b.includes(b.i)); g.lle[id] = [...g.lle[id], c, ...x.m, ...B.flatMap(b => b.c)]; g.ult = id; e = ev(g, "lleva", id, { c, m: [...x.m], b: B.map(b => ({ i: b.i, v: b.v, c: b.c, o: b.o })) }); if (!g.me.length && !g.bu.length) { g.esc[id]++; e.esc = 1; }
      } else if (x.a === "arma") {
        if (!g.k) return "mal"; const T = cas.arma(g, id, M, x); if (!T.length || !T.includes(x.v)) return "noarma"; const B = g.bu.filter(b => x.b.includes(b.i)), sube = B.find(b => b.v !== x.v), L = [...B.flatMap(b => b.c), ...x.m, c], su = L.reduce((a, k) => a + cas.nu(k), 0);
        g.man[id] = quita(M, c); g.me = g.me.filter(k => !x.m.includes(k)); g.bu = g.bu.filter(b => !x.b.includes(b.i)); const n = { i: ++g.nb, v: x.v, c: L, m: su > x.v ? 1 : 0, o: id }; g.bu.push(n); e = ev(g, "arma", id, { c, m: [...x.m], b: B.map(b => ({ i: b.i, v: b.v, c: b.c, o: b.o })), v: x.v, i: n.i, d: n.m }); if (sube) e.sube = sube.v;
      } else return "mal";
      const s = sig(g.orden, id, i => g.man[i].length); if (s) { g.turno = s; return; } if (this.hay(g)) { this.reparte(g); e.rep = 1; g.turno = sig(g.orden, id); return; } this.cuenta(g, e);
    },
    cuenta(g, e) { // lo que queda en la mesa (y en el mazo, si no alcanzó para otro reparto) es de quien se llevó algo por última vez, y no cuenta como barrida
      if (g.mazo.length) e.mz = g.mazo.length; const q = [...g.me, ...g.bu.flatMap(b => b.c), ...g.mazo.splice(0)]; if (q.length) { e.resto = q; if (g.ult != null) g.lle[g.ult] = [...g.lle[g.ult], ...q]; } e.u = g.ult; g.me = []; g.bu = []; g.fase = "cuenta"; g.turno = null; const C = {}, mx = f => { const L = g.orden.map(i => [i, f(g.lle[i])]).sort((a, b) => b[1] - a[1]); return L[0][1] && (!L[1] || L[0][1] > L[1][1]) ? L[0][0] : null; }, mc = mx(l => l.length), ms = mx(l => l.filter(c => palo(c) === "s").length);
      for (const i of g.orden) { const l = g.lle[i], k = C[i] = { n: l.length, s: l.filter(c => palo(c) === "s").length, a: l.filter(c => val(c) === "A").length, d: l.includes("10d") ? 2 : 0, p: l.includes("2s") ? 1 : 0, e: g.esc[i], mc: mc === i ? 3 : 0, ms: ms === i ? 1 : 0 }; k.t = k.a + k.d + k.p + k.e + k.mc + k.ms; g.pt[i] += k.t; }
      g.cta = C; const m = Math.max(...g.orden.map(i => g.pt[i])), w = g.orden.filter(i => g.pt[i] === m); if (g.meta === 1 || m >= g.meta && w.length === 1) g.fin = { g: w }; // si empatan, otra ronda
    },
    solo(g, id, az) {
      const M = g.man[id], F = [], nr = g.orden.length, V = L => L.reduce((a, c) => a + cas.vale(c), 0), mia = g.bu.some(b => b.o === id), riesgo = (me, bu) => { if (bu.length || !me.length) return 0; const s = me.reduce((a, c) => a + (cas.fig(c) ? 99 : cas.nu(c)), 0); return me.length === 1 ? .35 : s <= 10 ? .3 : 0; }; // dejar la mesa fácil de barrer
      for (const c of new Set(M)) {
        const k = cas.mejor(g, id, M, c); if (k) { const B = g.bu.filter(b => k.b.includes(b.i)), q = g.me.filter(z => !k.m.includes(z)), R1 = g.bu.filter(b => !k.b.includes(b.i)); F.push([{ a: "lleva", ...k }, V([c, ...k.m, ...B.flatMap(b => b.c)]) + (!q.length && !R1.length ? 1.2 : 0) - riesgo(q, R1)]); }
        if (!mia) { const q = [...g.me, c], abre = cas.fig(c) ? 0 : g.me.filter(z => !cas.fig(z) && cas.nu(z) + cas.nu(c) <= 10).length * .06; F.push([{ a: "deja", c }, -cas.vale(c) * .8 - abre - riesgo(q, g.bu) + (g.me.some(z => val(z) === val(c)) ? -.3 : 0)]); }
        if (g.k && !cas.fig(c)) for (const t of new Set(quita(M, c).filter(z => !cas.fig(z)).map(cas.nu))) { // construir para el turno siguiente: vale menos, porque se la pueden ganar
          const P1 = []; for (const m of cas.sumas(g.me, t - cas.nu(c))) if (m.length) P1.push({ c, m, b: [] }); if (t === cas.nu(c)) { const m = g.me.filter(z => val(z) === val(c)); if (m.length) P1.push({ c, m, b: [] }); } for (const b of g.bu) if (b.v !== t && !b.m && b.v + cas.nu(c) === t || b.v === t && cas.nu(c) === t) P1.push({ c, m: [], b: [b.i] });
          for (const p of P1.slice(0, 12)) { const r = g.me.filter(z => !p.m.includes(z) && !cas.fig(z) && cas.nu(z) === t); if (r.length) p.m = [...p.m, ...r]; const ot = g.bu.filter(b => b.v === t && !p.b.includes(b.i)); if (ot.length) p.b = [...p.b, ...ot.map(b => b.i)]; if (!cas.arma(g, id, M, p).includes(t)) continue; const B = g.bu.filter(b => p.b.includes(b.i)); F.push([{ a: "arma", v: t, ...p }, V([c, ...p.m, ...B.flatMap(b => b.c), M.find(z => cas.nu(z) === t && z !== c)]) * (nr === 2 ? .62 : .5) - .2]); }
        }
      }
      const x = F.map(([m, n]) => [m, n + az(20) / 100]).sort((a, b) => b[1] - a[1])[0][0]; return this.mover(g, id, x, az);
    },
    salir(g, id, az) { const t = g.turno === id ? sig(g.orden, id) : g.turno; g.bu.forEach(b => { if (b.o === id) b.o = null; }); g.mazo = mez([...g.mazo, ...g.man[id], ...g.lle[id]], az); const k = g.orden.indexOf(id); if (g.da > k) g.da--; ["man", "lle", "esc", "pt"].forEach(q => delete g[q][id]); if (g.cta) delete g.cta[id]; g.orden = g.orden.filter(i => i !== id); g.da %= Math.max(1, g.orden.length); if (g.ult === id) g.ult = null; const e = ev(g, "sale", id); if (g.fase !== "juego" || !g.orden.length) return; if (g.orden.some(i => g.man[i].length)) { g.turno = g.man[t].length ? t : sig(g.orden, t, i => g.man[i].length); return; } if (!this.hay(g)) return this.cuenta(g, e); g.turno = t; this.reparte(g); e.rep = 1; },
    ver(g, id) { const m = g.man[id]; return { fase: g.fase, turno: g.turno, orden: g.orden, mano: m ? [...m].sort((a, b) => num(a) - num(b)) : null, cu: Object.fromEntries(g.orden.map(i => [i, g.man[i].length])), me: g.me, bu: g.bu, ga: Object.fromEntries(g.orden.map(i => [i, g.lle[i].length])), esc: g.esc, pt: g.pt, meta: g.meta, k: g.k, r: g.r, ult: g.ult, mz: g.mazo.length, cta: g.cta, ev: g.ev, fin: g.fin }; }
  };

  /* ================= Dados mentirosos ================= */
  const bin = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }, exac = (n, k) => k < 0 || k > n ? 0 : bin(n, k) * (1 / 6) ** k * (5 / 6) ** (n - k), alMenos = (n, k) => { let s = 0; for (let i = Math.max(0, k); i <= n; i++) s += exac(n, i); return s; };
  const dados = { ...base, min: 2, max: 8,
    crear(ids, cfg, az) { const g = { orden: [...ids], q: Object.fromEntries(ids.map(i => [i, 5])), d: {}, ap: null, fase: "apuesta", fin: null, turno: uno(ids, az), r: 0 }; this.tira(g, az); return g; },
    vivos: g => g.orden.filter(i => g.q[i]), total: g => Object.values(g.q).reduce((a, b) => a + b, 0),
    tira(g, az) { g.r++; g.ap = null; g.res = null; g.fase = "apuesta"; for (const i of g.orden) g.d[i] = Array.from({ length: g.q[i] }, () => az(6) + 1).sort((a, b) => a - b); ev(g, "tiran", g.turno); },
    sube: (g, x) => !g.ap || x.n > g.ap.n || x.n === g.ap.n && x.c > g.ap.c,
    quien: g => g.fin || g.fase !== "apuesta" ? [] : [g.turno], auto: g => g.fin ? 0 : g.fase === "muestra" ? 7500 : 0,
    tic(g, az) { if (g.fase === "muestra") this.tira(g, az); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (x.a === "seguir") { if (g.fase !== "muestra") return "mal"; this.tira(g, az); return; } if (g.fase !== "apuesta") return "tarde"; if (g.turno !== id) return "noturno";
      if (x.a === "apuesta") { if (!Number.isInteger(x.n) || !Number.isInteger(x.c) || x.n < 1 || x.n > this.total(g) || x.c < 1 || x.c > 6) return "mal"; if (!this.sube(g, x)) return "sube"; g.ap = { n: x.n, c: x.c, id }; ev(g, "apuesta", id, { ap: g.ap }); g.turno = sig(g.orden, id, i => g.q[i]); return; }
      if (x.a !== "mentira" && x.a !== "exacto") return "mal"; if (!g.ap) return "sinap";
      const hay = Object.values(g.d).flat().filter(d => d === g.ap.c).length, ok = x.a === "mentira" ? hay < g.ap.n : hay === g.ap.n, V = this.vivos(g), p = x.a === "mentira" ? [ok ? g.ap.id : id] : ok ? V.filter(i => i !== id) : [id];
      p.forEach(i => g.q[i]--); g.res = { k: x.a, id, ap: g.ap, hay, ok, p, f: p.filter(i => !g.q[i]) }; g.fase = "muestra"; ev(g, "res", id); const q = this.vivos(g); if (q.length === 1) { g.fin = { g: q }; g.turno = null; return; }
      const e = x.a === "exacto" && ok ? id : p[0]; g.turno = g.q[e] ? e : sig(g.orden, e, i => g.q[i]);
    },
    solo(g, id, az) {
      const T = this.total(g), m = g.d[id], o = T - m.length, mio = c => m.filter(d => d === c).length, prob = (n, c) => alMenos(o, n - mio(c)), a = g.ap, azr = () => az(1000) / 1000;
      if (a) { const pv = prob(a.n, a.c), pe = exac(o, a.n - mio(a.c)); if (pe > .34 && azr() < .5) return this.mover(g, id, { a: "exacto" }, az); if (pv < .3 || a.n >= T && a.c === 6) return this.mover(g, id, { a: "mentira" }, az); }
      const L = []; for (let c = 1; c < 7; c++) for (let n = 1; n <= T; n++) if (this.sube(g, { n, c })) { L.push({ n, c, p: prob(n, c) + mio(c) * .05 }); if (a || n > T / 4) break; }
      if (!L.length) return this.mover(g, id, { a: "mentira" }, az); L.sort((x, y) => y.p - x.p); if (a && L[0].p < .33 && prob(a.n, a.c) < .5) return this.mover(g, id, { a: "mentira" }, az); const k = azr() < .2 && L[1] && L[1].p > .3 ? L[1] : L[0]; return this.mover(g, id, { a: "apuesta", n: k.n, c: k.c }, az);
    },
    salir(g, id) { const t = g.turno === id ? sig(g.orden, id, i => g.q[i]) : g.turno; g.orden = g.orden.filter(i => i !== id); delete g.q[id]; delete g.d[id]; if (g.ap && g.ap.id === id) g.ap = null; g.turno = t; ev(g, "sale", id); },
    ver(g, id) { return { turno: g.turno, orden: g.orden, q: g.q, mis: g.d[id] || null, d: g.fase === "muestra" ? g.d : null, ap: g.ap, fase: g.fase, res: g.res, ev: g.ev, r: g.r, tot: g.res ? Object.values(g.d).flat().length : this.total(g), fin: g.fin }; }
  };

  /* ================= Cuatro en línea ================= */
  const L4 = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(k => [r + a * k, c + b * k]); if (l.every(([y, x]) => y >= 0 && y < 6 && x >= 0 && x < 7)) L4.push(l.map(([y, x]) => y * 7 + x)); }
  const cae = (t, c) => { for (let r = 5; r >= 0; r--) if (t[r * 7 + c] == null) return r * 7 + c; return -1; }, gana4 = (t, i) => L4.find(l => l.includes(i) && l.every(k => t[k] === t[i]));
  const nota4 = (t, y) => { let s = 0; for (const l of L4) { let a = 0, b = 0; for (const k of l) if (t[k] != null) t[k] === y ? a++ : b++; if (a && !b) s += [0, 1, 6, 30][a]; if (b && !a) s -= [0, 1, 6, 34][b]; } for (let r = 0; r < 6; r++) if (t[r * 7 + 3] != null) s += t[r * 7 + 3] === y ? 4 : -4; return s; };
  const bus4 = (t, y, q, d, al, be) => { let hay = 0; for (const c of [3, 2, 4, 1, 5, 0, 6]) { const i = cae(t, c); if (i < 0) continue; hay = 1; t[i] = q; const v = gana4(t, i) ? 1e5 + d : d ? -bus4(t, y, 1 - q, d - 1, -be, -al) : (q === y ? 1 : -1) * nota4(t, y); t[i] = null; if (v > al) al = v; if (al >= be) break; } return hay ? al : 0; };
  const dos = { ...base, min: 2, max: 2, abierto: true, rinde(g, id) { g.fin = { g: g.orden.filter(i => i !== id), k: "rinde", id }; g.turno = null; ev(g, "rinde", id); }, salir(g, id) { g.fin = { g: g.orden.filter(i => i !== id), k: "sale" }; g.turno = null; ev(g, "sale", id); } };
  const cuatro = { ...dos,
    crear(ids) { return { orden: [...ids], t: Array(42).fill(null), turno: ids[0], ult: null, fin: null, ev: { n: 1, k: "abre", id: ids[0] } }; },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return this.rinde(g, id); if (g.turno !== id) return "noturno"; if (x.a !== "cae" || !Number.isInteger(x.c) || x.c < 0 || x.c > 6) return "mal"; const i = cae(g.t, x.c); if (i < 0) return "llenac"; g.t[i] = g.orden.indexOf(id); g.ult = i; ev(g, "cae", id, { i });
      const l = gana4(g.t, i); if (l) { g.fin = { g: [id], l: [...new Set(L4.filter(q => q.includes(i) && q.every(k => g.t[k] === g.t[i])).flat())] }; g.turno = null; } else if (g.t.every(v => v != null)) { g.fin = { g: [], k: "empate" }; g.turno = null; } else g.turno = sig(g.orden, id);
    },
    solo(g, id, az, niv = 2) {
      const y = g.orden.indexOf(id), t = [...g.t], C = [3, 2, 4, 1, 5, 0, 6].filter(c => cae(t, c) >= 0), n = C.map(c => { const i = cae(t, c); t[i] = y; const v = gana4(t, i) ? 1e6 : -bus4(t, y, 1 - y, [0, 3, 7][niv - 1], -1e9, 1e9); t[i] = null; return [c, v + (niv < 2 ? az(3) ? az(24) : az(2e5) : az(2))]; });
      return this.mover(g, id, { a: "cae", c: n.sort((a, b) => b[1] - a[1])[0][0] });
    },
    ver: g => ({ ...g })
  };

  /* ================= Damas (reglas españolas: dama voladora, captura obligatoria y la mayor posible) ================= */
  const dam = { col: p => p === "b" || p === "B" ? 0 : 1, rey: p => p === "B" || p === "N",
    caps(t, f, q) { // todas las capturas completas desde f
      const p = t[f], k = this.rey(p), S = []; t[f] = "";
      const ir = (i, ruta, x) => {
        let sigue = 0; const y = i >> 3, z = i & 7;
        for (const [a, b] of k ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : q ? [[1, 1], [1, -1]] : [[-1, 1], [-1, -1]]) {
          let r = y + a, c = z + b; if (k) while (r >= 0 && r < 8 && c >= 0 && c < 8 && !t[r * 8 + c]) { r += a; c += b; } if (r < 0 || r > 7 || c < 0 || c > 7) continue; const e = r * 8 + c; if (!t[e] || this.col(t[e]) === q || x.includes(e)) continue;
          r += a; c += b; while (r >= 0 && r < 8 && c >= 0 && c < 8 && !t[r * 8 + c]) { sigue = 1; ir(r * 8 + c, [...ruta, r * 8 + c], [...x, e]); if (!k) break; r += a; c += b; }
        } if (!sigue && x.length) S.push({ p: ruta, x });
      }; ir(f, [f], []); t[f] = p; return S;
    },
    movs(t, q) {
      let C = []; for (let i = 0; i < 64; i++) if (t[i] && this.col(t[i]) === q) C.push(...this.caps(t, i, q));
      if (C.length) { const m = Math.max(...C.map(c => c.x.length)); C = C.filter(c => c.x.length === m); const d = c => c.x.filter(i => this.rey(t[i])).length, n = Math.max(...C.map(d)); return C.filter(c => d(c) === n); }
      const M = []; for (let i = 0; i < 64; i++) if (t[i] && this.col(t[i]) === q) for (const [a, b] of this.rey(t[i]) ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : q ? [[1, 1], [1, -1]] : [[-1, 1], [-1, -1]]) { let r = (i >> 3) + a, c = (i & 7) + b; while (r >= 0 && r < 8 && c >= 0 && c < 8 && !t[r * 8 + c]) { M.push({ p: [i, r * 8 + c], x: [] }); if (!this.rey(t[i])) break; r += a; c += b; } } return M;
    },
    haz(t, m) { t = [...t]; const f = m.p[0], h = m.p.at(-1), p = t[f]; t[f] = ""; for (const i of m.x) t[i] = ""; t[h] = p === "b" && h < 8 ? "B" : p === "n" && h > 55 ? "N" : p; return t; },
    nota(t, q) { let s = 0; for (let i = 0; i < 64; i++) if (t[i]) { const c = this.col(t[i]), v = this.rey(t[i]) ? 330 : 100 + (c ? i >> 3 : 7 - (i >> 3)) * 3 + ((i & 7) > 1 && (i & 7) < 6 ? 2 : 0) + ((c ? i < 8 : i > 55) ? 6 : 0); s += c === q ? v : -v; } return s; },
    bus(t, q, d, al, be) { const M = this.movs(t, q); if (!M.length) return -1e5 - d; if (d <= 0 && !M[0].x.length || d < -6) return this.nota(t, q); for (const m of M) { const v = -this.bus(this.haz(t, m), 1 - q, d - 1, -be, -al); if (v > al) al = v; if (al >= be) break; } return al; } };
  const damas = { ...dos,
    crear(ids) { const t = Array(64).fill(""); for (let i = 0; i < 64; i++) if (((i >> 3) + (i & 7)) % 2 === 0) t[i] = i < 24 ? "n" : i > 39 ? "b" : ""; return { orden: [...ids], t, turno: ids[0], ult: null, q: 0, rep: {}, fin: null, ev: { n: 1, k: "abre", id: ids[0] } }; },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return this.rinde(g, id); if (g.turno !== id) return "noturno"; if (x.a !== "mueve" || !Array.isArray(x.p)) return "mal"; const q = g.orden.indexOf(id), M = dam.movs(g.t, q), m = M.find(o => o.p.join() === x.p.join() && (!x.x || o.x.join() === String(x.x))); if (!m) return M[0] && M[0].x.length ? "come" : "nopuede";
      const p = g.t[m.p[0]]; g.t = dam.haz(g.t, m); const cor = g.t[m.p.at(-1)] !== p; g.ult = m.p; ev(g, "mueve", id, { p: m.p, x: m.x, cor }); g.turno = sig(g.orden, id); g.q = m.x.length || !dam.rey(p) ? 0 : g.q + 1; const k = g.t.join(",") + q; g.rep = g.q ? { ...g.rep, [k]: (g.rep[k] || 0) + 1 } : {};
      if (!dam.movs(g.t, 1 - q).length) { g.fin = { g: [id], k: g.t.some(o => o && dam.col(o) !== q) ? "encierro" : "todas" }; g.turno = null; } else if (g.q >= 50 || g.rep[k] >= 3) { g.fin = { g: [], k: g.q >= 50 ? "sincomer" : "repite" }; g.turno = null; }
    },
    solo(g, id, az, niv = 2) { const q = g.orden.indexOf(id), M = mez(dam.movs(g.t, q), az); if (!M.length) return "mal"; const n = M.map(m => [m, -dam.bus(dam.haz(g.t, m), 1 - q, [0, 3, 5][niv - 1], -1e9, 1e9) + (niv < 2 ? az(90) : 0)]).sort((a, b) => b[1] - a[1])[0][0]; return this.mover(g, id, { a: "mueve", p: n.p, x: n.x.join() }); },
    ver(g, id) { const { rep, ...o } = g, q = g.orden.indexOf(id); return { ...o, movs: g.turno === id ? dam.movs(g.t, q) : [], obliga: g.turno && dam.movs(g.t, g.orden.indexOf(g.turno))[0].x.length > 0 }; }
  };

  /* ================= Ajedrez ================= */
  const aj = (() => {
    const N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], O = [[1, 0], [-1, 0], [0, 1], [0, -1]], T8 = [...D, ...O], w = p => p < "a", V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
    const hecho = L => Array.from({ length: 64 }, (_, i) => L.map(([a, b]) => { const r = (i >> 3) + a, c = (i & 7) + b; return r < 0 || r > 7 || c < 0 || c > 7 ? -1 : r * 8 + c; }).filter(x => x >= 0)), CN = hecho(N), CK = hecho(T8), RA = L => Array.from({ length: 64 }, (_, i) => L.map(([a, b]) => { const o = []; let r = (i >> 3) + a, c = (i & 7) + b; while (r >= 0 && r < 8 && c >= 0 && c < 8) { o.push(r * 8 + c); r += a; c += b; } return o; })), RD = RA(D), RO = RA(O);
    const ini = () => ({ b: [..."rnbqkbnrpppppppp", ...Array(32).fill(""), ..."PPPPPPPPRNBQKBNR"], t: 0, c: "KQkq", e: -1, h: 0 });
    const ataca = (b, i, por) => { // ¿el color "por" (0 blancas) ataca la casilla i?
      const P = x => por ? x : x.toUpperCase(), r = i >> 3, c = i & 7, f = por ? r - 1 : r + 1; if (f >= 0 && f < 8) { if (c && b[f * 8 + c - 1] === P("p")) return true; if (c < 7 && b[f * 8 + c + 1] === P("p")) return true; }
      for (const j of CN[i]) if (b[j] === P("n")) return true; for (const j of CK[i]) if (b[j] === P("k")) return true;
      for (const l of RD[i]) for (const j of l) if (b[j]) { if (b[j] === P("b") || b[j] === P("q")) return true; break; } for (const l of RO[i]) for (const j of l) if (b[j]) { if (b[j] === P("r") || b[j] === P("q")) return true; break; } return false;
    };
    const jaque = (s, t = s.t) => ataca(s.b, s.b.indexOf(t ? "k" : "K"), 1 - t);
    const pseudo = (s, cap) => {
      const { b, t } = s, M = [], mio = p => p && (w(p) ? 0 : 1) === t, pon = (f, h) => { if (mio(b[h])) return; if (!cap || b[h]) M.push({ f, h }); };
      for (let i = 0; i < 64; i++) { const p = b[i]; if (!mio(p)) continue; const k = p.toLowerCase();
        if (k === "p") { const d = t ? 8 : -8, r = i >> 3, c = i & 7, ult = t ? 6 : 1, add = h => { if (r === ult) for (const q of cap ? ["q"] : ["q", "r", "b", "n"]) M.push({ f: i, h, q }); else M.push({ f: i, h }); }; if (!b[i + d]) { if (!cap || r === ult) add(i + d); if (!cap && r === (t ? 1 : 6) && !b[i + 2 * d]) M.push({ f: i, h: i + 2 * d }); } for (const z of [-1, 1]) if (c + z >= 0 && c + z < 8) { const h = i + d + z; if (b[h] && !mio(b[h]) || h === s.e) add(h); } }
        else if (k === "n") CN[i].forEach(h => pon(i, h)); else if (k === "k") { CK[i].forEach(h => pon(i, h)); if (!cap) { const f = t ? 4 : 60; if (i === f && !ataca(b, f, 1 - t)) { if (s.c.includes(t ? "k" : "K") && !b[f + 1] && !b[f + 2] && !ataca(b, f + 1, 1 - t)) M.push({ f, h: f + 2 }); if (s.c.includes(t ? "q" : "Q") && !b[f - 1] && !b[f - 2] && !b[f - 3] && !ataca(b, f - 1, 1 - t)) M.push({ f, h: f - 2 }); } } }
        else for (const l of [...k !== "r" ? RD[i] : [], ...k !== "b" ? RO[i] : []]) for (const h of l) { if (b[h]) { if (!mio(b[h])) M.push({ f: i, h }); break; } if (!cap) M.push({ f: i, h }); } } return M;
    };
    const QC = { 0: "q", 7: "k", 4: "kq", 56: "Q", 63: "K", 60: "KQ" };
    const haz = (s, m) => { const b = s.b.slice(), p = b[m.f], k = p.toLowerCase(); let x = b[m.h], c = s.c, e = -1; b[m.f] = ""; b[m.h] = m.q ? s.t ? m.q : m.q.toUpperCase() : p; if (k === "p") { if (m.h === s.e) { const z = m.h + (s.t ? -8 : 8); x = b[z]; b[z] = ""; } if (Math.abs(m.h - m.f) === 16) e = (m.h + m.f) / 2; } if (k === "k" && Math.abs(m.h - m.f) === 2) { const a = m.h > m.f; b[a ? m.f + 1 : m.f - 1] = b[a ? m.f + 3 : m.f - 4]; b[a ? m.f + 3 : m.f - 4] = ""; }
      if (c) for (const i of [m.f, m.h]) if (QC[i]) for (const q of QC[i]) c = c.replace(q, ""); return { b, t: 1 - s.t, c, e, h: k === "p" || x ? 0 : s.h + 1, x }; };
    const legales = (s, cap) => pseudo(s, cap).filter(m => !jaque(haz(s, m), s.t));
    const cen = i => 3.5 - Math.max(Math.abs((i >> 3) - 3.5), Math.abs((i & 7) - 3.5));
    const nota = s => { let v = 0, fin = 0; for (const p of s.b) if (p && !"pPkK".includes(p)) fin += V[p.toLowerCase()]; for (let i = 0; i < 64; i++) { const p = s.b[i]; if (!p) continue; const k = p.toLowerCase(), b = w(p), r = b ? 7 - (i >> 3) : i >> 3, c = i & 7; let q = V[k]; if (k === "p") q += r * r * (fin < 2600 ? 3 : 1) + (c > 1 && c < 6 && r > 1 ? r * 4 : 0); else if (k === "n") q += cen(i) * 12 - (r ? 0 : 12); else if (k === "b") q += cen(i) * 6 - (r ? 0 : 12); else if (k === "r") q += r === 6 ? 20 : c === 3 || c === 4 ? 6 : 0; else if (k === "q") q += cen(i) * 2; else q += fin < 2600 ? cen(i) * 12 : (r ? -r * 14 : 0) + (c === 6 || c === 2 || c === 1 ? 26 : c === 3 || c === 5 ? -12 : 0); v += b ? q : -q; } return s.t ? -v : v; };
    let tope = 0, nodos = 0; const ord = (s, M) => M.map(m => { const x = s.b[m.h]; return [m, (x ? V[x.toLowerCase()] * 10 - V[s.b[m.f].toLowerCase()] + 5000 : 0) + (m.q === "q" ? 6000 : 0)]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const calma = (s, al, be, d) => { if (!(++nodos & 255) && Date.now() > tope) throw "t"; const v = nota(s); if (v >= be) return be; if (v > al) al = v; if (d < 1) return al; for (const m of ord(s, pseudo(s, true))) { const n = haz(s, m); if (jaque(n, s.t)) continue; const q = -calma(n, -be, -al, d - 1); if (q >= be) return be; if (q > al) al = q; } return al; };
    const bus = (s, d, al, be) => { if (d <= 0) return calma(s, al, be, 5); if (!(++nodos & 255) && Date.now() > tope) throw "t"; let hay = 0; for (const m of ord(s, pseudo(s))) { const n = haz(s, m); if (jaque(n, s.t)) continue; hay = 1; const v = -bus(n, d - 1, -be, -al); if (v >= be) return be; if (v > al) al = v; } return hay ? al : jaque(s) ? -50000 - d : 0; };
    const piensa = (s, niv, az) => { let L = mez(legales(s), az).map(m => [m, 0]); const D = [1, 2, 5][niv - 1]; tope = Date.now() + [300, 700, 1300][niv - 1]; nodos = 0; try { for (let d = 1; d <= D; d++) { let al = -1e9; const n = []; for (const [m] of L) { const v = -bus(haz(s, m), d - 1, -1e9, niv < 3 ? 1e9 : -al + 1); n.push([m, v]); if (v > al) al = v; } L = n.sort((a, b) => b[1] - a[1]); } } catch (e) { if (e !== "t") throw e; } if (niv < 2) { L = L.map(([m, v]) => [m, v + az(130)]).sort((a, b) => b[1] - a[1]); } else { const k = L.filter(x => x[1] >= L[0][1] - (niv < 3 ? 14 : 0)); return uno(k, az)[0]; } return L[0][0]; };
    const poco = b => { const l = b.map((p, i) => [p, i]).filter(([p]) => p && !"kK".includes(p)); return !l.length || l.length === 1 && "nNbB".includes(l[0][0]) || l.every(([p]) => "bB".includes(p)) && new Set(l.map(([, i]) => ((i >> 3) + i) % 2)).size === 1; };
    const llave = s => s.b.map(p => p || ".").join("") + s.t + s.c + (s.e >= 0 && pseudo(s).some(m => m.h === s.e && s.b[m.f].toLowerCase() === "p") ? s.e : "");
    return { ini, legales, haz, jaque, piensa, poco, llave };
  })();
  const ajedrez = { ...dos,
    crear(ids) { const s = aj.ini(); return { orden: [...ids], s, rep: { [aj.llave(s)]: 1 }, turno: ids[0], ult: null, com: [], fin: null, ev: { n: 1, k: "abre", id: ids[0] } }; },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return this.rinde(g, id); if (g.turno !== id) return "noturno"; if (x.a !== "mueve") return "mal"; const L = aj.legales(g.s), m = L.find(o => o.f === x.f && o.h === x.h && (o.q || "") === (x.q || "")); if (!m) return aj.jaque(g.s) ? "enjaque" : "nopuede";
      const p = g.s.b[m.f], n = aj.haz(g.s, m); if (n.x) g.com = [...g.com, n.x]; const x0 = n.x; delete n.x; g.s = n; g.ult = [m.f, m.h]; const k = aj.llave(n); g.rep = n.h ? { ...g.rep, [k]: (g.rep[k] || 0) + 1 } : { [k]: 1 }; const jq = aj.jaque(n), hay = aj.legales(n).length; ev(g, "mueve", id, { f: m.f, h: m.h, p, x: x0 || "", q: m.q || "", jq, en: p.toLowerCase() === "k" && Math.abs(m.h - m.f) === 2 }); g.turno = sig(g.orden, id);
      const f = !hay ? jq ? [[id], "mate"] : [[], "ahogado"] : g.rep[k] >= 3 ? [[], "repite"] : n.h >= 100 ? [[], "cincuenta"] : aj.poco(n.b) ? [[], "poco"] : null; if (f) { g.fin = { g: f[0], k: f[1] }; g.turno = null; }
    },
    solo(g, id, az, niv = 1) { const m = aj.piensa(g.s, niv, az); return this.mover(g, id, { a: "mueve", ...m }); },
    ver(g, id) { return { orden: g.orden, t: g.s.b, turno: g.turno, ult: g.ult, com: g.com, ev: g.ev, fin: g.fin, jq: aj.jaque(g.s), movs: g.turno === id ? aj.legales(g.s) : [] }; }
  };

  /* ================= Reversi ================= */
  const rv = (() => {
    const RA = Array.from({ length: 64 }, (_, i) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => { const l = []; let r = (i >> 3) + a, c = (i & 7) + b; while (r >= 0 && r < 8 && c >= 0 && c < 8) { l.push(r * 8 + c); r += a; c += b; } return l; }).filter(l => l.length > 1)); // lo que se ve desde cada casilla, en las ocho direcciones
    const de = t => Int8Array.from(t, v => v == null ? -1 : v), vol = (t, i, k) => { const v = []; if (t[i] >= 0) return v; for (const l of RA[i]) { let n = 0; while (n < l.length && t[l[n]] === 1 - k) n++; if (n && n < l.length && t[l[n]] === k) for (let j = 0; j < n; j++) v.push(l[j]); } return v; };
    const movs = (t, k) => { const M = []; for (let i = 0; i < 64; i++) if (t[i] < 0) { const v = vol(t, i, k); if (v.length) M.push({ i, v }); } return M; }, haz = (t, m, k) => { t = t.slice(); t[m.i] = k; for (const i of m.v) t[i] = k; return t; };
    // Lo que vale cada casilla: las esquinas son oro, y las que las regalan, un peligro mientras la esquina siga libre
    const F = [120, -25, 18, 6, -25, -45, -4, -4, 18, -4, 12, 3, 6, -4, 3, 2], PE = Array.from({ length: 64 }, (_, i) => { const r = i >> 3, c = i & 7; return F[Math.min(r, 7 - r) * 4 + Math.min(c, 7 - c)]; }), ESQ = Array.from({ length: 64 }, (_, i) => { const r = i >> 3, c = i & 7, a = Math.min(r, 7 - r), b = Math.min(c, 7 - c); return a < 2 && b < 2 && a + b ? (r > 3 ? 56 : 0) + (c > 3 ? 7 : 0) : -1; }), ORD = Array.from({ length: 64 }, (_, i) => i).sort((a, b) => PE[b] - PE[a]), PO = ORD.reduce((o, i, k) => (o[i] = k, o), []);
    const nota = (t, k) => { let s = 0; for (let i = 0; i < 64; i++) if (t[i] >= 0) { const e = ESQ[i], v = e >= 0 && t[e] >= 0 ? 10 : PE[i]; s += t[i] === k ? v : -v; } return s + 9 * (movs(t, k).length - movs(t, 1 - k).length); };
    const bus = (t, k, d, al, be, paso) => { const M = movs(t, k); if (!M.length) { if (paso) { let s = 0; for (const v of t) s += v < 0 ? 0 : v === k ? 1 : -1; return s * 1000; } return -bus(t, 1 - k, d, -be, -al, 1); } if (d <= 0) return nota(t, k); M.sort((a, b) => PO[a.i] - PO[b.i]); for (const m of M) { const v = -bus(haz(t, m, k), 1 - k, d - 1, -be, -al); if (v > al) al = v; if (al >= be) break; } return al; };
    return { de, vol, movs, haz, bus, cu: t => [0, 1].map(k => t.filter(v => v === k).length) };
  })();
  const reversi = { ...dos,
    crear(ids) { const t = Array(64).fill(null); t[28] = t[35] = 0; t[27] = t[36] = 1; return { orden: [...ids], t, turno: ids[0], ult: null, fin: null, ev: { n: 1, k: "abre", id: ids[0] } }; },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return this.rinde(g, id); if (g.turno !== id) return "noturno"; if (x.a !== "pone" || !Number.isInteger(x.i) || x.i < 0 || x.i > 63) return "mal"; if (g.t[x.i] != null) return "ocupada"; const k = g.orden.indexOf(id), v = rv.vol(rv.de(g.t), x.i, k); if (!v.length) return "novoltea";
      g.t = [...g.t]; g.t[x.i] = k; for (const i of v) g.t[i] = k; g.ult = x.i; const e = ev(g, "pone", id, { i: x.i, v }), t = rv.de(g.t);
      if (rv.movs(t, 1 - k).length) g.turno = g.orden[1 - k]; else if (rv.movs(t, k).length) e.pasa = g.orden[1 - k]; /* no tiene dónde: sigue el mismo */ else { const [a, b] = rv.cu(g.t); g.fin = { g: a === b ? [] : [g.orden[a > b ? 0 : 1]], k: !a || !b ? "todas" : a + b === 64 ? "lleno" : "nadie" }; g.turno = null; }
    },
    solo(g, id, az, niv = 2) {
      const k = g.orden.indexOf(id), t = rv.de(g.t), M = mez(rv.movs(t, k), az), lib = t.filter(v => v < 0).length; if (!M.length) return "mal";
      const n = M.map(m => [m.i, niv < 2 ? m.v.length + az(5) : -rv.bus(rv.haz(t, m, k), 1 - k, niv < 3 ? 1 : lib < 11 ? 20 : 3, -1e9, 1e9) + (niv < 3 ? az(26) : 0)]).sort((a, b) => b[1] - a[1])[0][0]; return this.mover(g, id, { a: "pone", i: n });
    },
    ver: g => ({ ...g, cu: rv.cu(g.t), movs: g.turno ? rv.movs(rv.de(g.t), g.orden.indexOf(g.turno)).map(m => m.i) : [] })
  };

  /* ================= Backgammon ================= */
  // Cada quien cuenta las puntas desde su casa: f[k][0] es su punta 1 y f[k][23] la 24; f[k][24] es la barra. La punta p de uno es la 23 - p del otro. Lo que falta para 15 ya salió
  const bgm = (() => {
    const SAL = () => { const a = Array(25).fill(0); a[23] = 2; a[12] = 5; a[7] = 3; a[5] = 5; return a; }, suma = a => a.reduce((x, y) => x + y, 0), fuera = a => 15 - suma(a), pasos = a => a.reduce((x, n, i) => x + n * (i + 1), 0);
    const va = (Y, E, de, d) => { // a dónde llega: -1 si sale del tablero, null si no puede
      if (!Y[de] || Y[24] && de !== 24) return null; const a = de - d; if (a >= 0) return E[23 - a] > 1 ? null : a; for (let i = 6; i < 25; i++) if (Y[i]) return null; if (a === -1) return -1; for (let i = de + 1; i < 6; i++) if (Y[i]) return null; return -1;
    };
    const haz = (Y, E, de, a) => { Y = Y.slice(); Y[de]--; if (a >= 0) { Y[a]++; if (E[23 - a] === 1) { E = E.slice(); E[23 - a] = 0; E[24]++; } } return [Y, E]; };
    const D = da => [...new Set(da)], menos = (da, d) => { const i = da.indexOf(d); return [...da.slice(0, i), ...da.slice(i + 1)]; };
    const tope = (Y, E, da, M = new Map()) => { // cuántos dados se pueden usar como máximo
      if (!da.length || !suma(Y)) return 0; const k = Y.join() + "|" + E[24] + "|" + E.join("") + "|" + da.join(); if (M.has(k)) return M.get(k); let m = 0; for (const d of D(da)) { for (let i = 24; i >= 0 && m < da.length; i--) { const a = va(Y, E, i, d); if (a != null) m = Math.max(m, 1 + tope(...haz(Y, E, i, a), menos(da, d), M)); } if (m === da.length) break; } M.set(k, m); return m;
    };
    // Las jugadas que valen con los dados que quedan: hay que usar todos los que se pueda, y si solo entra uno de los dos, el mayor
    const legal = (Y, E, da) => { const M = new Map(), t = tope(Y, E, da, M), r = []; if (!t) return r; for (const d of D(da)) for (let i = 24; i >= 0; i--) { const a = va(Y, E, i, d); if (a != null && 1 + tope(...haz(Y, E, i, a), menos(da, d), M) === t) r.push({ de: i, d, a }); } if (t === 1 && D(da).length > 1) { const x = Math.max(...r.map(m => m.d)); return r.filter(m => m.d === x); } return r; };
    // Una ficha puede seguir con otro dado en el mismo toque: todos los lugares a donde llega, con los dados que gasta
    const llega = (Y, E, da, de) => { const r = new Map(); (function f(Y, E, da, i, p) { for (const m of legal(Y, E, da)) if (m.de === i) { const q = [...p, m.d]; if (!r.has(m.a) || r.get(m.a).length > q.length) r.set(m.a, q); if (m.a >= 0) f(...haz(Y, E, i, m.a), menos(da, m.d), m.a, q); } })(Y, E, da, de, []); return r; };
    // Todas las posiciones a las que se puede llegar con la tirada, y la primera jugada de cada una
    const finales = (Y, E, da, tm = 4000) => { const R1 = new Map(), V = new Set(), t = tope(Y, E, da); (function f(Y, E, da, n, p) { const k = Y.join() + "|" + E.join() + "|" + da.length; if (V.has(k) || R1.size > tm) return; V.add(k); if (n === t || !suma(Y)) { const q = Y.join() + "|" + E.join(); if (!R1.has(q)) R1.set(q, { Y, E, p }); return; } for (const m of legal(Y, E, da)) f(...haz(Y, E, m.de, m.a), menos(da, m.d), n + 1, p || m); })(Y, E, da, 0, null); return [...R1.values()]; };
    const TIR = []; for (let a = 1; a < 7; a++) for (let b = a; b < 7; b++) TIR.push([a, b, a === b ? 1 : 2]);
    // De cuántas de las 36 tiradas alcanzan a una ficha sola que está a esa distancia
    const DIR = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3]; const alc = n => n < 13 ? DIR[n] : { 15: 1, 16: 1, 18: 1, 20: 1, 24: 1 }[n] || 0;
    const nota = (Y, E) => { // qué tan buena queda la mesa para Y cuando le toca al otro
      const py = pasos(Y), pe = pasos(E); if (!suma(Y)) return 1e4 + (fuera(E) ? 0 : 500); let v = (pe - py) * 1; let my = -1, me = -1; for (let i = 24; i >= 0; i--) { if (my < 0 && Y[i]) my = i; if (me < 0 && E[i]) me = i; } if (my + me < 23) return v * 1.6 + (fuera(Y) - fuera(E)) * 6 - Y.slice(0, 6).reduce((s, n, i) => s + (n > 3 ? (n - 3) * 1.5 : 0) + (n ? 0 : i < 4 ? .7 : 0), 0) - Y.slice(6, 24).reduce((s, n, i) => s + n * .4 * (i > 5 ? 1.5 : 1), 0); // ya se cruzaron: es una carrera
      let casa = 0; for (let i = 0; i < 6; i++) if (Y[i] > 1) casa++; let casE = 0; for (let i = 0; i < 6; i++) if (E[i] > 1) casE++;
      for (let i = 0; i < 24; i++) { if (Y[i] === 1) { let p = 0; const mio = 23 - i; for (let j = mio + 1; j < 25; j++) if (E[j]) p = Math.max(p, 0) + alc(j - mio) * (1 - p / 36) * (j === 24 ? 1.1 : 1); v -= Math.min(33, p) / 36 * (24 - i) * (.8 + casE * .22) + (i < 6 ? 2 : 0); } else if (Y[i] > 1) { v += [3, 4, 7, 9, 11, 10, 8, 5, 4, 3, 2, 2, 1, 1, 1, 2, 2, 3, 5, 7, 7, 5, 2, 0][i] * .9; if (Y[i] > 3) v -= (Y[i] - 3) * 1.6; } }
      let s = 0, mx = 0; for (let i = 0; i < 24; i++) { s = Y[i] > 1 ? s + 1 : 0; mx = Math.max(mx, s); } let atras = 0; for (let i = 18; i < 25; i++) atras += E[i]; v += mx > 2 ? (mx - 2) * (4 + atras * 2) : 0; v += E[24] * (9 + casa * 5) - Y[24] * (9 + casE * 5); return v;
    };
    const mejor = (Y, E, da) => { let b = null, m = -1e9; for (const f of finales(Y, E, da, 700)) { const n = nota(f.Y, f.E); if (n > m) { m = n; b = f; } } return [b, m]; };
    const piensa = (Y, E, da, niv, az) => { // la primera jugada de lo que conviene
      const F = finales(Y, E, da).map(f => ({ ...f, n: nota(f.Y, f.E) })).sort((a, b) => b.n - a.n); if (!F.length) return null; if (niv < 2) return F[az(3) ? Math.min(F.length - 1, az(Math.max(1, Math.ceil(F.length * .6)))) : 0].p; if (niv < 3 || F.length < 2) return F[F.length > 1 && !az(6) ? 1 : 0].p;
      const T1 = F.slice(0, 4).filter(f => f.n > F[0].n - 14); if (T1.length < 2) return F[0].p; let b = T1[0], m = -1e9; for (const f of T1) { let s = 0; for (const [x, y, w] of TIR) { const [, r] = mejor(f.E, f.Y, x === y ? [x, x, x, x] : [y, x]); s += w * (r === -1e9 ? nota(f.E, f.Y) : r); } if (-s / 36 > m) { m = -s / 36; b = f; } } return b.p; // el difícil mira además qué puede contestar el otro con cada tirada
    };
    return { SAL, suma, fuera, pasos, va, haz, menos, tope, legal, llega, finales, nota, piensa };
  })();
  const backgammon = { ...dos,
    crear(ids, cfg, az) { let a, b; do { a = az(6) + 1; b = az(6) + 1; } while (a === b); const q = a > b ? 0 : 1, g = { orden: [...ids], f: [bgm.SAL(), bgm.SAL()], turno: ids[q], fase: "mueve", tir: [Math.max(a, b), Math.min(a, b)], da: [Math.max(a, b), Math.min(a, b)], de: [], fin: null }; ev(g, "abre", ids[q], { d: [a, b] }); return g; }, // cada uno tira un dado: empieza el mayor, con los dos
    yo: (g, id) => { const k = g.orden.indexOf(id); return [g.f[k], g.f[1 - k], k]; },
    pon(g, k, Y, E) { g.f = k ? [E, Y] : [Y, E]; },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return this.rinde(g, id); if (g.turno !== id) return "noturno"; let [Y, E, k] = this.yo(g, id); const otro = g.orden[1 - k];
      if (x.a === "tira") { if (g.fase !== "tira") return "yatiraste"; const a = az(6) + 1, b = az(6) + 1; g.tir = [a, b]; g.da = a === b ? [a, a, a, a] : [Math.max(a, b), Math.min(a, b)]; g.de = []; const e = ev(g, "tira", id, { d: [a, b] }); if (bgm.legal(Y, E, g.da).length) g.fase = "mueve"; else { e.no = 1; g.da = []; g.turno = otro; } return; }
      if (g.fase !== "mueve") return "tiradado";
      if (x.a === "deshace") { if (!g.de.length) return "nadades"; const q = g.de.at(-1); g.de = g.de.slice(0, -1); g.f = q.f; g.da = q.da; ev(g, "deshace", id, q.m); return; }
      if (x.a === "listo") { if (bgm.legal(Y, E, g.da).length) return "faltamover"; g.turno = otro; g.fase = "tira"; g.da = []; g.de = []; ev(g, "listo", id); return; }
      if (x.a !== "mueve" || !Array.isArray(x.d) || !x.d.length || x.d.length > 4 || !Number.isInteger(x.de) || x.de < 0 || x.de > 24) return "mal";
      const f0 = g.f, d0 = g.da, p = [], h = []; let i = x.de, da = g.da; for (const d of x.d) { const m = i >= 0 && bgm.legal(Y, E, da).find(q => q.de === i && q.d === d); if (!m) { if (p.length) return "nopuede"; return !Y[i] ? "nofichas" : Y[24] && i !== 24 ? "enbarra" : "nopuede"; } h.push(m.a >= 0 && E[23 - m.a] === 1 ? 1 : 0); [Y, E] = bgm.haz(Y, E, i, m.a); da = bgm.menos(da, d); i = m.a; p.push(i); }
      this.pon(g, k, Y, E); g.da = da; g.de = [...g.de, { f: f0, da: d0, m: { de: x.de, p, h } }]; const e = ev(g, "mueve", id, { de: x.de, p, h, d: x.d }); if (!bgm.suma(Y)) { g.fin = { g: [id], k: bgm.fuera(E) ? "normal" : E.slice(18).some(n => n) ? "triple" : "doble" }; g.turno = null; g.de = []; } else if (!bgm.legal(Y, E, da).length) e.ya = 1;
    },
    solo(g, id, az, niv = 2) { if (g.fase === "tira") return this.mover(g, id, { a: "tira" }, az); const [Y, E] = this.yo(g, id), m = bgm.piensa(Y, E, g.da, niv, az); return this.mover(g, id, m && g.da.length ? { a: "mueve", de: m.de, d: [m.d] } : { a: "listo" }, az); },
    ver(g, id) { const { de, ...o } = g, t = g.turno && g.fase === "mueve" ? bgm.legal(...this.yo(g, g.turno).slice(0, 2), g.da) : []; return { ...o, des: de.length, mov: t, ya: g.fase === "mueve" && !g.fin && !t.length, pas: g.f.map(bgm.pasos), sal: g.f.map(bgm.fuera) }; }
  };

  /* ================= Batalla naval ================= */
  const BAR = [5, 4, 3, 3, 2], celdas = (b, l) => Array.from({ length: l }, (_, k) => b.h ? b.y * 10 + b.x + k : (b.y + k) * 10 + b.x), cabe = (b, l) => Number.isInteger(b.x) && Number.isInteger(b.y) && b.x >= 0 && b.y >= 0 && (b.h ? b.x + l <= 10 && b.y < 10 : b.y + l <= 10 && b.x < 10);
  const flota = az => { for (;;) { const F = [], u = new Set(); for (const l of BAR) { for (let q = 0; q < 99; q++) { const b = { x: az(10), y: az(10), h: az(2) }; if (cabe(b, l) && celdas(b, l).every(c => !u.has(c))) { celdas(b, l).forEach(c => u.add(c)); F.push(b); break; } } } if (F.length === 5) return F; } };
  const naval = { ...dos, abierto: false,
    crear(ids, cfg, az) { const g = { orden: [...ids], f: {}, ti: {}, listo: {}, turno: null, fase: "arma", ult: null, pri: uno(ids, az), fin: null }; ids.forEach(i => { g.f[i] = flota(az); g.ti[i] = []; }); ev(g, "abre", null); return g; },
    quien: g => g.fin ? [] : g.fase === "arma" ? g.orden.filter(i => !g.listo[i]) : [g.turno], clave: g => g.fase === "arma" ? "arma" : String(g.ev.n),
    hund(g, id) { return g.f[id].map((b, k) => celdas(b, BAR[k])).map(c => c.every(i => g.ti[id].includes(i))); }, // barcos de id ya hundidos. ti[id]: tiros que recibió
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (x.a === "rendir") return this.rinde(g, id);
      if (g.fase === "arma") {
        if (g.listo[id]) return "yalisto"; if (x.a === "mezcla") { g.f[id] = flota(az); ev(g, "arma", id); return; }
        if (x.a === "flota") { const F = x.f; if (!Array.isArray(F) || F.length !== 5 || !F.every((b, k) => b && cabe(b, BAR[k]))) return "nocabe"; const c = F.flatMap((b, k) => celdas(b, BAR[k])); if (new Set(c).size !== 17) return "nocabe"; g.f[id] = F.map(b => ({ x: b.x, y: b.y, h: b.h ? 1 : 0 })); ev(g, "arma", id); return; }
        if (x.a === "listo") { g.listo[id] = 1; ev(g, "listo", id); if (g.orden.every(i => g.listo[i])) { g.fase = "tiros"; g.turno = g.pri; ev(g, "empieza", g.pri); } return; } return "mal";
      }
      if (g.turno !== id) return "noturno"; if (x.a !== "tiro" || !Number.isInteger(x.i) || x.i < 0 || x.i > 99) return "mal"; const o = sig(g.orden, id); if (g.ti[o].includes(x.i)) return "yatiro"; const a = this.hund(g, o); g.ti[o] = [...g.ti[o], x.i]; const h = this.hund(g, o), k = h.findIndex((v, q) => v && !a[q]), da = g.f[o].some((b, q) => celdas(b, BAR[q]).includes(x.i)); ev(g, "tiro", id, { i: x.i, da, ...k >= 0 ? { hu: k } : {} }); if (h.every(Boolean)) { g.fin = { g: [id] }; g.turno = null; } else if (da) g.ev.otra = 1; else g.turno = o; // si acierta, vuelve a disparar
    },
    solo(g, id, az, niv = 2) {
      if (g.fase === "arma") return this.mover(g, id, { a: "listo" }, az); const o = sig(g.orden, id), T = new Set(g.ti[o]), h = this.hund(g, o), F = g.f[o].map((b, k) => celdas(b, BAR[k])), hun = new Set(F.filter((_, k) => h[k]).flat()), toc = new Set(F.flat().filter(c => T.has(c) && !hun.has(c))), p = Array(100).fill(0);
      if (niv < 2 && !toc.size) { let i; do i = az(100); while (T.has(i)); return this.mover(g, id, { a: "tiro", i }, az); }
      BAR.forEach((l, k) => { if (h[k]) return; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) for (const q of [0, 1]) { const b = { x, y, h: q }; if (!cabe(b, l)) continue; const c = celdas(b, l); if (c.some(i => T.has(i) && !toc.has(i))) continue; const t = c.filter(i => toc.has(i)).length; if (toc.size && !t) continue; for (const i of c) if (!T.has(i)) p[i] += t ? 40 ** t : 1; } });
      let L = p.map((v, i) => [v, i]).filter(([v, i]) => !T.has(i)), m = Math.max(...L.map(x => x[0])); L = L.filter(x => x[0] >= m * (niv < 2 ? .3 : .999)); return this.mover(g, id, { a: "tiro", i: uno(L, az)[1] }, az);
    },
    ver(g, id) { const yo = g.f[id] ? id : null, o = yo ? sig(g.orden, id) : null, lado = i => { const h = this.hund(g, i), F = g.f[i].map((b, k) => celdas(b, BAR[k])), oc = new Set(F.flat()); return { ti: g.ti[i].map(c => [c, oc.has(c) ? 1 : 0]), hu: h.map((v, k) => v ? { k, ...g.f[i][k] } : null).filter(Boolean), qu: h.filter(v => !v).length }; };
      return { orden: g.orden, turno: g.turno, fase: g.fase, listo: g.listo, ev: g.ev, fin: g.fin, l: Object.fromEntries(g.orden.map(i => [i, lado(i)])), mia: yo ? g.f[yo] : null, o, todo: g.fin ? g.f : null }; }
  };

  /* ================= Ludo ================= */
  // Cada ficha: -1 en casa, 0 a 50 en la pista (contada desde su salida), 51 a 55 en su recta y 56 en la meta
  const SEG = [0, 8, 13, 21, 26, 34, 39, 47], abs = (k, p) => (p + k * 13) % 52;
  const ludo = { ...base, min: 2, max: 4, abierto: true,
    crear(ids, cfg, az) { const K = ids.length === 2 ? [0, 2] : [0, 1, 2, 3], g = { orden: [...ids], k: {}, f: {}, turno: uno(ids, az), dado: null, seis: 0, fin: null }; ids.forEach((i, q) => { g.k[i] = K[q]; g.f[i] = [-1, -1, -1, -1]; }); ev(g, "abre", g.turno); return g; },
    barrera(g, id, a) { return g.orden.some(i => i !== id && g.f[i].filter(p => p >= 0 && p < 51 && abs(g.k[i], p) === a).length > 1); }, // dos fichas juntas de otro color cierran el paso
    puede(g, id) { const d = g.dado; if (!d || g.turno !== id) return []; const L = []; g.f[id].forEach((p, q) => { if (p === 56) return; if (p < 0) { if (d === 6 && !this.barrera(g, id, abs(g.k[id], 0))) L.push(q); return; } if (p + d > 56) return; for (let s = p + 1; s <= Math.min(50, p + d); s++) if (this.barrera(g, id, abs(g.k[id], s))) return; L.push(q); }); return L; },
    auto: g => g.fin || !g.dado || g.libre ? 0 : 1300, // sin jugada posible, el turno pasa solo
    tic(g) { if (g.dado && !g.libre) { ev(g, "nada", g.turno, { d: g.dado }); this.pasa(g); } },
    pasa(g) { g.dado = null; g.seis = 0; g.turno = sig(g.orden, g.turno); },
    quien: g => g.fin ? [] : g.dado && !g.libre ? [] : [g.turno],
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (g.turno !== id) return "noturno";
      if (x.a === "dado") { if (g.dado) return "yatiraste"; const d = az(6) + 1; if (d === 6 && ++g.seis === 3) { ev(g, "tres", id, { d }); this.pasa(g); return; } if (d !== 6) g.seis = 0; g.dado = d; g.libre = this.puede(g, id).length > 0; ev(g, "dado", id, { d }); return; }
      if (x.a !== "ficha") return "mal"; if (!g.dado) return "tiradado"; if (!this.puede(g, id).includes(x.q)) return "nopuede"; const d = g.dado, p = g.f[id][x.q], h = p < 0 ? 0 : p + d; g.f[id][x.q] = h; const e = ev(g, "ficha", id, { q: x.q, de: p, a: h, d }); let otra = d === 6;
      if (h < 51) { const a = abs(g.k[id], h); if (!SEG.includes(a)) for (const i of g.orden) if (i !== id) g.f[i] = g.f[i].map((o, z) => { if (o >= 0 && o < 51 && abs(g.k[i], o) === a) { e.come = { id: i, q: z, de: o }; otra = true; return -1; } return o; }); }
      if (h === 56) { e.meta = 1; otra = true; if (g.f[id].every(o => o === 56)) { g.fin = { g: [id] }; g.turno = null; g.dado = null; return; } } g.dado = null; if (otra) e.otra = 1; else this.pasa(g);
    },
    solo(g, id, az) {
      if (!g.dado) return this.mover(g, id, { a: "dado" }, az); const L = this.puede(g, id); if (!L.length) return this.tic(g); const k = g.k[id], ries = a => SEG.includes(a) ? 0 : g.orden.reduce((s, i) => s + (i === id ? 0 : g.f[i].filter(o => { if (o < 0 || o > 50) return false; const z = (a - abs(g.k[i], o) + 52) % 52; return z > 0 && z < 7 && o + z < 51; }).length), 0);
      const n = q => { const p = g.f[id][q], h = p < 0 ? 0 : p + g.dado; let v = h; if (p < 0) v += 45; if (h === 56) v += 60; if (h > 50) v += 25; else { const a = abs(k, h); if (SEG.includes(a)) v += 22; else for (const i of g.orden) if (i !== id) for (const o of g.f[i]) if (o >= 0 && o < 51 && abs(g.k[i], o) === a) v += 60 + o; if (g.f[id].some((o, z) => z !== q && o === h)) v += 18; else v -= ries(a) * (12 + h / 3); } if (p >= 0 && p < 51) v += ries(abs(k, p)) * (10 + p / 3); return v; };
      return this.mover(g, id, { a: "ficha", q: L.sort((a, b) => n(b) - n(a))[0] }, az);
    },
    salir(g, id) { const t = g.turno === id; if (t) { this.pasa(g); } g.orden = g.orden.filter(i => i !== id); delete g.f[id]; ev(g, "sale", id); },
    ver(g, id) { return { orden: g.orden, k: g.k, f: g.f, turno: g.turno, dado: g.dado, libre: g.libre, ev: g.ev, fin: g.fin, puede: this.puede(g, id) }; }
  };

  /* ================= Blackjack ================= */
  const bv = c => { const v = val(c); return v === "A" ? 11 : "JQK".includes(v) ? 10 : +v; }, suma = m => { let s = m.reduce((a, c) => a + bv(c), 0), a = m.filter(c => val(c) === "A").length; while (s > 21 && a) { s -= 10; a--; } return { s, blanda: a > 0 }; }, esBJ = m => m.length === 2 && suma(m).s === 21;
  const bj = { ...base, min: 1, max: 7, abierto: true, cfg: { r: 10 }, ops: { r: [5, 10, 20] },
    crear(ids, cfg, az) { const g = { orden: [...ids], fi: Object.fromEntries(ids.map(i => [i, 500])), ap: {}, m: {}, casa: [], fase: "apuesta", turno: null, r: 1, tr: cfg.r || 10, mazo: [], fin: null, ult: {} }; ev(g, "abre", null); return g; },
    vivos: g => g.orden.filter(i => g.fi[i] > 0 || g.ap[i]), quien(g) { return g.fin ? [] : g.fase === "apuesta" ? g.orden.filter(i => g.fi[i] >= 10 && !g.ap[i]) : g.fase === "seguro" ? g.orden.filter(i => g.m[i] && g.se[i] == null && g.fi[i] >= g.ap[i] / 2) : g.fase === "juego" ? [g.turno] : []; }, clave: g => g.fase === "apuesta" ? "a" + g.r : g.fase === "seguro" ? "s" + g.r : String(g.ev.n),
    // El seguro: con un as a la vista, cada quien puede pagar la mitad de su apuesta a que la casa tiene blackjack. Paga 2 a 1. Lo deciden todos a la vez y después la casa mira su carta tapada.
    // tope: en una sala sin reloj, quien no contesta en ese tiempo se queda sin seguro, para que la mesa siga
    tope: g => g.fase === "seguro" ? 25000 : 0,
    auto: g => g.fin ? 0 : g.fase === "mira" ? 900 : g.fase === "casa" ? 1100 : g.fase === "pago" ? 7000 : 0,
    da(g, az) { if (!g.mazo.length) g.mazo = mez(Array.from({ length: 6 }, baraja).flat(), az); return g.mazo.pop(); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (x.a === "seguir") { if (g.fase !== "pago") return "mal"; this.tic(g, az); return; }
      if (g.fase === "apuesta") { if (g.ap[id]) return "yaaposto"; if (x.a !== "apuesta" || !Number.isInteger(x.n) || x.n < 10 || x.n % 10 || x.n > g.fi[id]) return "monto"; g.ap[id] = x.n; g.fi[id] -= x.n; ev(g, "apuesta", id, { m: x.n }); if (!this.quien(g).length) this.reparte(g, az); return; }
      if (g.fase === "seguro") { if (x.a !== "seguro" || typeof x.s !== "boolean") return "tarde"; if (!g.m[id]) return "miras"; if (g.se[id] != null) return "yaseguro"; if (!this.quien(g).includes(id)) return "sinseguro"; const n = x.s ? g.ap[id] / 2 : 0; g.se[id] = n; g.fi[id] -= n; ev(g, n ? "seguro" : "noseg", id, { m: n }); if (!this.quien(g).length) g.fase = "mira"; return; }
      if (g.fase !== "juego") return "tarde"; if (g.turno !== id) return "noturno"; const h = g.m[id][g.h];
      if (x.a === "pedir") { const c = this.da(g, az); h.c.push(c); ev(g, "pide", id, { c }); if (suma(h.c).s >= 21) this.sigue(g, az); return; }
      if (x.a === "plantar") { ev(g, "planta", id); this.sigue(g, az); return; }
      if (x.a === "doblar") { if (h.c.length !== 2 || g.fi[id] < h.a) return "nodobla"; g.fi[id] -= h.a; h.a *= 2; h.d = 1; const c = this.da(g, az); h.c.push(c); ev(g, "dobla", id, { c }); this.sigue(g, az); return; }
      if (x.a === "separar") { if (!this.separa(g, id)) return "nosepara"; g.fi[id] -= h.a; const [a, b] = h.c, as = val(a) === "A"; g.m[id].splice(g.h, 1, { c: [a, this.da(g, az)], a: h.a, s: 1 }, { c: [b, this.da(g, az)], a: h.a, s: 1 }); ev(g, "separa", id); if (as) { g.h++; this.sigue(g, az); } else if (suma(g.m[id][g.h].c).s === 21) this.sigue(g, az); return; }
      return "mal";
    },
    separa(g, id) { const h = g.m[id] && g.m[id][g.h]; return !!h && h.c.length === 2 && bv(h.c[0]) === bv(h.c[1]) && g.m[id].length < 4 && g.fi[id] >= h.a && !(h.s && val(h.c[0]) === "A"); },
    reparte(g, az) { if (g.mazo.length < 80) g.mazo = mez(Array.from({ length: 6 }, baraja).flat(), az); g.m = {}; for (const i of g.orden) if (g.ap[i]) g.m[i] = [{ c: [this.da(g, az), this.da(g, az)], a: g.ap[i] }]; g.casa = [this.da(g, az), this.da(g, az)]; g.oculta = true; ev(g, "reparte", null); g.fase = "juego"; g.turno = null; g.h = 0; g.se = {}; if (val(g.casa[0]) === "A") { g.fase = "seguro"; if (!this.quien(g).length) g.fase = "mira"; return; } if (esBJ(g.casa)) { g.turno = null; g.oculta = false; g.fase = "casa"; return; } this.sigue(g, az, true); },
    sigue(g, az, ini) { // siguiente mano por jugar
      const L = g.orden.filter(i => g.m[i]); let k = ini ? 0 : L.indexOf(g.turno), h = ini ? 0 : g.h + 1; for (; k < L.length; k++, h = 0) for (; h < g.m[L[k]].length; h++) { const c = g.m[L[k]][h].c; if (suma(c).s < 21) { g.turno = L[k]; g.h = h; return; } } g.turno = null; g.fase = "casa";
    },
    tic(g, az) {
      // La casa mira: con blackjack la ronda termina ahí; si no lo tiene, se queda con los seguros y se juega
      if (g.fase === "mira") { if (esBJ(g.casa)) { g.oculta = false; g.fase = "casa"; ev(g, "voltea", null, { mira: 1 }); return; } ev(g, "limpia", null, { se: { ...g.se } }); g.fase = "juego"; this.sigue(g, az, true); return; }
      if (g.fase === "casa") { if (g.oculta) { g.oculta = false; ev(g, "voltea", null); return; } const vivo = Object.values(g.m).flat().some(h => suma(h.c).s <= 21 && !(esBJ(h.c) && !h.s)); if (vivo && suma(g.casa).s < 17) { const c = this.da(g, az); g.casa.push(c); ev(g, "casa", null, { c }); return; } this.paga(g); return; }
      if (g.fase === "pago") { if (g.r >= g.tr || !g.orden.some(i => g.fi[i] >= 10)) { const m = Math.max(...g.orden.map(i => g.fi[i])); g.fin = { g: m ? g.orden.filter(i => g.fi[i] === m) : [] }; return; } g.r++; g.ap = {}; g.m = {}; g.casa = []; g.fase = "apuesta"; ev(g, "ronda", null); }
    },
    paga(g) { const C = suma(g.casa).s, cb = esBJ(g.casa); g.ult = {}; for (const i in g.m) { let n = 0; for (const h of g.m[i]) { const s = suma(h.c).s, b = esBJ(h.c) && !h.s; h.r = s > 21 ? "pasa" : b && !cb ? "bj" : cb && !b ? "pierde" : C > 21 || s > C ? "gana" : s === C ? "empata" : "pierde"; const v = { pasa: 0, pierde: 0, empata: 1, gana: 2, bj: 2.5 }[h.r] * h.a; g.fi[i] += v; n += v - h.a; } const q = g.se && g.se[i] || 0; if (q && cb) { g.fi[i] += 3 * q; n += 2 * q; } else n -= q; g.ult[i] = n; } g.fase = "pago"; ev(g, "pago", null); },
    solo(g, id, az, niv) { // niv solo llega con los rivales de la app: de vez en cuando se animan al seguro. Por una persona ausente, la app nunca lo paga
      if (g.fase === "seguro") return this.mover(g, id, { a: "seguro", s: !!niv && az(5) === 0 }, az);
      if (g.fase === "apuesta") { const f = g.fi[id], n = Math.max(10, Math.min(f, uno([10, 20, 20, 30, 50], az) * (f > 700 ? 2 : 1))); return this.mover(g, id, { a: "apuesta", n: Math.floor(Math.min(n, f) / 10) * 10 }, az); }
      const h = g.m[id][g.h], { s, blanda } = suma(h.c), d = bv(g.casa[0]), v = val(h.c[0]), dobla = h.c.length === 2 && g.fi[id] >= h.a; if (this.separa(g, id) && (v === "A" || v === "8" || "2379".includes(v) && d < 8 && v !== "9" || v === "9" && ![7, 10, 11].includes(d) || v === "6" && d < 7)) return this.mover(g, id, { a: "separar" }, az);
      if (dobla && !blanda && (s === 11 && d < 11 || s === 10 && d < 10 || s === 9 && d > 2 && d < 7)) return this.mover(g, id, { a: "doblar" }, az); const pide = blanda ? s < 18 || s === 18 && d > 8 : s < 12 || s === 12 && (d < 4 || d > 6) || s < 17 && d > 6; return this.mover(g, id, { a: pide ? "pedir" : "plantar" }, az);
    },
    salir(g, id, az) { const t = g.turno === id; if (t) { g.h = 99; this.sigue(g, az); } g.orden = g.orden.filter(i => i !== id); delete g.m[id]; delete g.ap[id]; delete g.fi[id]; if (g.se) delete g.se[id]; ev(g, "sale", id); if (g.fase === "seguro" && !this.quien(g).length) g.fase = "mira"; if (g.fase === "apuesta" && g.orden.some(i => g.ap[i]) && !this.quien(g).length) this.reparte(g, az); },
    ver(g, id) { const M = {}; for (const i in g.m) M[i] = g.m[i].map(h => ({ ...h, t: suma(h.c).s, bl: suma(h.c).blanda, bj: esBJ(h.c) && !h.s })); const mi = g.turno === id && g.fase === "juego" ? g.m[id][g.h] : null, cs = g.oculta ? g.casa.slice(0, 1) : g.casa;
      return { orden: g.orden, fi: g.fi, ap: g.ap, m: M, casa: cs, oc: !!g.oculta && g.casa.length > 0, ct: cs.length ? suma(cs).s : 0, cbj: !g.oculta && esBJ(g.casa), fase: g.fase, turno: g.turno, h: g.h, r: g.r, tr: g.tr, ult: g.ult, se: g.se || {}, os: g.fase === "seguro" && this.quien(g).includes(id) ? g.ap[id] / 2 : 0, ev: g.ev, fin: g.fin, op: mi ? { d: mi.c.length === 2 && g.fi[id] >= mi.a, s: this.separa(g, id) } : null, falta: this.quien(g) }; }
  };

  /* ================= Dibuja y adivina ================= */
  const llano = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/^\s*(el|la|los|las|un|una|unos|unas)\s+/, "").replace(/\s+/g, " ").trim();
  const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
  const pinta = { ...base, min: 3, max: 12, cfg: { v: 1, s: 80 }, ops: { v: [1, 2, 3], s: [60, 80, 100] }, conMazo: true,
    mazoOk: x => Array.isArray(x) && x.length >= 60 && x.length <= 400 && x.every(w => typeof w === "string" && w.length > 1 && w.length < 40),
    crear(ids, cfg, az, mazo) { const g = { orden: [...ids], pt: Object.fromEntries(ids.map(i => [i, 0])), cola: Array.from({ length: cfg.v || 1 }, () => ids).flat(), mazo: mez([...new Set(mazo)], az).slice(0, 3 * ids.length * (cfg.v || 1)), k: 0, seg: cfg.s || 80, uno: !!cfg.uno, fin: null, turno: null }; this.ronda(g); return g; },
    ronda(g) { g.turno = g.cola.shift(); g.k++; g.fase = "elige"; g.op = g.mazo.splice(0, 3); g.w = null; g.ac = []; g.chat = []; ev(g, "ronda", g.turno); },
    quien: g => g.fin ? [] : g.fase === "elige" ? [g.turno] : [], clave: g => g.fase + g.k,
    auto: g => g.fin ? 0 : g.fase === "elige" ? g.uno ? 0 : 15000 : g.fase === "dibuja" ? g.seg * 1000 : g.uno ? 0 : 7000,
    tic(g, az) { if (g.fase === "elige") { g.w = g.op[0]; g.fase = "dibuja"; ev(g, "dibuja", g.turno); } else if (g.fase === "dibuja") this.cierra(g); else if (g.cola.length) this.ronda(g); else { const m = Math.max(...Object.values(g.pt)); g.fin = { g: g.orden.filter(i => g.pt[i] === m && m) }; g.turno = null; } },
    cierra(g) { g.fase = "muestra"; ev(g, "muestra", g.turno); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id)) return "miras";
      if (x.a === "elige") { if (g.fase !== "elige" || g.turno !== id) return "noturno"; if (!g.op.includes(x.w)) return "mal"; g.w = x.w; g.fase = "dibuja"; ev(g, "dibuja", id); return; }
      if (g.uno && x.a === "seguir") { if (g.fase !== "muestra") return "mal"; return this.tic(g, az); }
      if (g.uno && x.a === "acerto") { if (g.fase !== "dibuja") return "tarde"; if (x.id != null) { if (!g.orden.includes(x.id) || x.id === g.turno) return "mal"; g.pt[x.id]++; g.pt[g.turno]++; g.ac = [x.id]; } this.cierra(g); return; }
      if (x.a !== "prueba" || g.uno) return "mal"; if (g.fase !== "dibuja") return "tarde"; if (id === g.turno) return "dibujas"; if (g.ac.includes(id)) return "yaacerto"; const t = typeof x.t === "string" ? x.t.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40) : ""; if (!t) return "mal"; const a = llano(t), b = llano(g.w);
      if (a === b || a.replace(/ /g, "") === b.replace(/ /g, "")) { g.ac.push(id); g.pt[id] += [5, 4, 3][g.ac.length - 1] || 2; g.pt[g.turno] += 2; ev(g, "acierta", id); g.chat = [...g.chat, { id, ok: 1 }].slice(-20); if (g.ac.length >= g.orden.length - 1) this.cierra(g); return; }
      ev(g, "prueba", id); g.chat = [...g.chat, { id, t }].slice(-20); if (b.length > 3 && dist(a, b) === 1) return "casi";
    },
    solo(g, id, az) { if (g.fase === "elige") this.tic(g, az); },
    salir(g, id) { const t = g.turno === id; g.orden = g.orden.filter(i => i !== id); g.cola = g.cola.filter(i => i !== id); g.ac = g.ac.filter(i => i !== id); delete g.pt[id]; ev(g, "sale", id); if (t) { if (g.w) g.fase = "muestra"; else { g.fase = "muestra"; g.w = g.op[0]; } } else if (g.fase === "dibuja" && g.ac.length >= g.orden.length - 1) this.cierra(g); },
    ver(g, id) { const sabe = id === g.turno || g.fase === "muestra" || g.fin || g.ac.includes(id); return { orden: g.orden, turno: g.turno, fase: g.fase, k: g.k, tk: g.k + g.cola.length, pt: g.pt, ac: g.ac, chat: g.chat, ev: g.ev, fin: g.fin, op: g.fase === "elige" && id === g.turno ? g.op : null, w: g.w && sabe ? g.w : null, hue: g.w ? g.w.replace(/[^\s\-.,'’]/g, "_") : null, seg: g.seg }; }
  };

  /* ================= Misterio en la mansión ================= */
  // Mansión La herradura, de 13 x 15 casillas. Una posición es una casilla (fila * 13 + columna), una habitación (-1 a -9) o el vestíbulo (-10).
  // PTA: casillas a las que da cada puerta. DIR: cuartos unidos por una puerta doble. PAS: cuartos unidos por una trampilla. Las dos se usan al empezar el turno, sin dados
  const MAPA = ["OOOOGGGGGLLLL", "OOOOGGGGGLLLL", "OOOOGGGGGLLLL", "OOOOGGGGGLLLL", ".............", "TTTT.HHH.CCCC", "TTTT.HHH.CCCC", "TTTT.HHH.CCCC", "TTTT.....CCCC", "TTTT.III.BBBB", "MMMM.III.BBBB", "MMMM.III.BBBB", "MMMM,,,,,RRRR", "MMMM~~,~~RRRR", "MMMM~~,~~RRRR"], ANC = 13, VES = -10;
  const cs = (f, c) => f * ANC + c, PTA = [[cs(4, 1)], [cs(10, 8)], [cs(10, 4), cs(12, 4)], [cs(4, 6)], [cs(12, 8)], [cs(4, 11), cs(8, 8)], [cs(8, 6), cs(12, 6)], [cs(4, 11)], [cs(4, 1), cs(8, 4)]], PVE = [cs(4, 6), cs(6, 4), cs(6, 8)];
  const DIR = [[3], [5, 4], [8], [0, 7], [1], [1], [], [3], [2]], PAS = { 0: [8], 8: [0], 2: [6], 6: [2, 4], 4: [6] }, ESQ = [0, 7, 2, 4], INI = Array(6).fill(VES), esPas = c => c >= 0 && ".,".includes((MAPA[c / ANC | 0] || "")[c % ANC] || " ");
  const TODAS = [...[0, 1, 2, 3, 4, 5].map(i => "s" + i), ...[0, 1, 2, 3, 4, 5].map(i => "a" + i), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => "l" + i)];
  const alcance = (pos, n, occ) => { // casillas y habitaciones a las que se llega con n pasos, sin cruzar fichas ni moverse en diagonal. El vestíbulo se cruza como una casilla más
    const d = {}, H = {}, yo = pos < 0 && pos > VES ? -1 - pos : null; let F, k = pos < 0 ? 1 : 0;
    F = pos >= 0 ? [pos] : (pos === VES ? PVE : PTA[yo]).filter(c => !occ.has(c)); d[VES] = pos === VES ? 0 : null; F.forEach(c => d[c] = k);
    while (F.length) { const G = [], va = c => { if (occ.has(c) || d[c] != null) return; d[c] = k + 1; G.push(c); };
      for (const c of F) { if (c === VES) { PVE.forEach(va); continue; } PTA.forEach((P, r) => { if (r !== yo && P.includes(c) && H[r] == null) H[r] = k + 1; }); if (PVE.includes(c)) va(VES); const x = c % ANC; [x < ANC - 1 && c + 1, x > 0 && c - 1, c + ANC, c - ANC].forEach(q => { if (q !== false && esPas(q)) va(q); }); } F = G; k++; }
    return { L: [...Object.keys(H).filter(r => H[r] <= n).map(r => -1 - r), ...Object.keys(d).map(Number).filter(c => c >= 0 && c !== pos && d[c] <= n)], H, d };
  };
  // 29 pistas. pide: nombras una carta y quien la tenga la enseña a todos. testigo: eliges a alguien y enseña una. izq: cada uno muestra una a su izquierda. todos: cada uno enseña una
  const PISTAS = Object.entries({ pides: 4, pidea: 4, pidel: 4, testigo: 4, izq: 4, todos: 2, atajo: 4, prisa: 3 }).flatMap(([k, n]) => Array(n).fill(k));
  const misterio = { ...base, min: 2, max: 6, cfg: { q: "a" }, ops: { q: ["a", "c"] },
    crear(ids, cfg, az) {
      const s = "s" + az(6), a = "a" + az(6), l = "l" + az(9), g = { tb: 3, q: cfg.q === "c" ? "c" : "a", tra: {}, nad: [], nov: {}, arm: mez([0, 1, 2, 3, 4, 5, 6, 7, 8], az).slice(0, 6), ini: {}, orden: [...ids], sol: { s, a, l }, man: {}, per: {}, pos: [...INI], vis: {}, log: [], pub: [], fuera: [], occ4: null, uno: !!cfg.uno, turno: null, fase: "inicio", dado: null, fin: null }; let m = mez(TODAS.filter(c => ![s, a, l].includes(c)), az);
      const K = cfg.per || {}; const us = new Set(); ids.forEach(i => { if (Number.isInteger(K[i]) && K[i] >= 0 && K[i] < 6 && !us.has(K[i])) { g.per[i] = K[i]; us.add(K[i]); } }); const li = mez([0, 1, 2, 3, 4, 5].filter(k => !us.has(k)), az); ids.forEach(i => { if (g.per[i] == null) g.per[i] = li.pop(); });
      if (ids.length === 2) { g.occ4 = {}; ESQ.forEach(r => g.occ4[r] = m.pop()); } ids.forEach(i => { g.man[i] = []; g.vis[i] = {}; }); const k0 = az(ids.length); m.forEach((c, i) => g.man[ids[(i + k0) % ids.length]].push(c));
      g.mz = mez(PISTAS, az); let L = ids; ids.forEach(i => g.ini[i] = []); while (L.length !== 1) { L.forEach(i => g.ini[i].push(az(6) + 1)); const u = i => g.ini[i].at(-1), t = Math.max(...L.map(u)); L = L.filter(i => u(i) === t); if (ids.length === 1) break; } g.turno = L[0]; ev(g, "abre", g.turno); return g;
    },
    vivos: g => g.orden.filter(i => !g.fuera.includes(i)), hab: (g, id) => { const p = g.pos[g.per[id]]; return p < 0 && p !== VES ? -1 - p : null; }, occ: (g, id) => new Set(g.pos.filter((p, k) => p >= 0 && k !== g.per[id])),
    quien: g => g.fin ? [] : g.fase === "muestra" ? [g.pre.de] : g.fase === "pmuestra" ? [g.pista.de] : [g.turno],
    pasa(g) { delete g.tra[g.turno]; delete g.nov[g.turno]; g.turno = sig(g.orden, g.turno, i => !g.fuera.includes(i)); g.fase = "inicio"; g.dado = null; g.al = null; g.pista = null; },
    entra(g, id, r) { g.pos[g.per[id]] = -1 - r; g.fase = "sugiere"; if (g.occ4 && g.occ4[r] && !g.vis[id][g.occ4[r]]) { g.vis[id][g.occ4[r]] = "mesa"; g.ev.ve = { id, c: g.occ4[r] }; } },
    publica(g, c, de) { if (!g.pub.includes(c)) g.pub.push(c); for (const i of g.orden) if (!(g.man[i] || []).includes(c)) g.vis[i][c] = de; },
    // Con la regla clásica solo se pregunta al entrar, o si otra persona te llevó hasta ahí
    puede: (g, id) => g.q !== "c" || !!g.tra[id], ocultas: (g, i) => (g.man[i] || []).filter(c => !g.pub.includes(c)),
    anda(g, id) { g.fase = "mueve"; if (g.al.length) return; const h = this.hab(g, id); ev(g, "atrapado", id, { d: g.dado }); if (h != null && this.puede(g, id)) g.fase = "sugiere"; else this.pasa(g); },
    saca(g, id) { for (let q = 0; q < 40; q++) { const k = g.mz.shift(); g.mz.push(k); let op = null; if (k.startsWith("pide")) op = TODAS.filter(c => c[0] === k[4] && !g.man[id].includes(c) && !g.pub.includes(c) && !g.nad.includes(c)); else if (k === "testigo") op = g.orden.filter(i => i !== id && this.ocultas(g, i).length); else if (k === "todos" && !g.orden.some(i => this.ocultas(g, i).length)) op = []; if (!op || op.length) return { k, ...(op && { op }) }; } return { k: "prisa" }; },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; if (g.fase === "pmuestra") { const de = g.pista.de; if (id !== de) return "noturno"; if (x.a !== "mostrar" || !this.ocultas(g, de).includes(x.c)) return "mal"; this.publica(g, x.c, de); g.pista.c = x.c; ev(g, "revela", g.turno, { p: { k: "testigo", c: x.c, de } }); return this.anda(g, g.turno); } if (g.fase === "muestra") { if (id !== g.pre.de) return "noturno"; if (x.a !== "mostrar" || !g.pre.c.includes(x.c)) return "mal"; return this.ensena(g, x.c); }
      if (g.turno !== id) return "noturno"; const h = this.hab(g, id);
      if (x.a === "tirar") {
        if (g.fase !== "inicio") return "yatiraste"; const d = [az(6) + 1, az(6) + 1]; g.dado = d; let n = d[0] + d[1]; ev(g, "dado", id, { d }); const P = d.includes(1) ? g.pista = this.saca(g, id) : null, k = P && P.k; if (k) g.ev.pista = k; if (k === "prisa") n += 6;
        if (k === "todos") { P.to = g.orden.filter(i => this.ocultas(g, i).length).map(i => [uno(this.ocultas(g, i), az), i]); P.to.forEach(([c, i]) => this.publica(g, c, i)); }
        if (k === "izq") { P.iz = {}; g.orden.forEach(i => { const a = sig(g.orden, i), l = g.man[i].filter(c => !g.vis[a][c]), c = uno(l.length ? l : g.man[i], az); if (c) P.iz[a] = [c, i]; }); for (const a in P.iz) { g.vis[a][P.iz[a][0]] = P.iz[a][1]; if (a !== id) g.nov[a] = P.iz[a]; } }
        g.al = k === "atajo" ? [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => r !== h).map(r => -1 - r) : alcance(g.pos[g.per[id]], n, this.occ(g, id)).L; g.np = n; if (P && P.op) { g.fase = "pista"; return; } this.anda(g, id); return;
      }
      if (x.a === "pista") {
        if (g.fase !== "pista") return "mal"; const P = g.pista; if (!P.op.includes(P.k === "testigo" ? x.de : x.c)) return "mal"; delete P.op;
        if (P.k === "testigo") { P.de = x.de; const l = this.ocultas(g, x.de); if (!g.uno && l.length > 1) { g.fase = "pmuestra"; ev(g, "pista", id, { p: { k: P.k, de: x.de } }); return; } P.c = uno(l, az); this.publica(g, P.c, x.de); }
        else { P.c = x.c; const de = g.orden.find(i => g.man[i].includes(x.c)); if (de) { P.de = de; this.publica(g, x.c, de); } else { P.nadie = 1; g.nad.push(x.c); } }
        ev(g, "revela", id, { p: { k: P.k, c: P.c, de: P.de, nadie: P.nadie } }); return this.anda(g, id);
      }
      if (x.a === "puerta") { if (g.fase !== "inicio" || h == null || !DIR[h].includes(x.r)) return "mal"; ev(g, "puerta", id, { r: x.r, de: h }); this.entra(g, id, x.r); return; }
      if (x.a === "pasadizo") { const L = h == null ? null : PAS[h], q = L && (x.r == null ? L[0] : x.r); if (g.fase !== "inicio" || !L || !L.includes(q)) return "mal"; ev(g, "pasadizo", id, { r: q, de: h }); this.entra(g, id, q); return; }
      if (x.a === "ir") { if (g.fase !== "mueve") return "tiradado"; if (!g.al.includes(x.p)) return "nollega"; ev(g, "ir", id, { p: x.p }); g.al = null; if (x.p < 0) this.entra(g, id, -1 - x.p); else { g.pos[g.per[id]] = x.p; this.pasa(g); } return; }
      if (x.a === "sugerir") {
        if (h == null || !["inicio", "sugiere"].includes(g.fase)) return "enhab"; if (g.fase === "inicio" && !this.puede(g, id)) return "clasica"; if (!/^s[0-5]$/.test(x.s) || !/^a[0-5]$/.test(x.arma)) return "elige3"; const T = [x.s, x.arma, "l" + h], no = [], k = +x.s[1], lle = g.orden.find(i => g.per[i] === k); if (lle && lle !== id && g.pos[k] !== -1 - h) g.tra[lle] = true; g.pos[k] = -1 - h; g.arm[+x.arma[1]] = h; let de = null, i = sig(g.orden, id); while (i !== id) { if (g.man[i].some(c => T.includes(c))) { de = i; break; } no.push(i); i = sig(g.orden, i); }
        g.pre = { id, t: T, no, de, c: de ? g.man[de].filter(c => T.includes(c)) : [] }; g.log = [...g.log, { id, t: T, no, de }].slice(-60); ev(g, "sugiere", id, { t: T, no, de }); if (!de) { g.fase = "cierra"; return; } g.fase = "muestra"; if (g.uno || g.pre.c.length === 1) this.ensena(g, uno(g.pre.c, az)); return;
      }
      if (x.a === "acusar") {
        if (h == null) return "enhab"; if (!["inicio", "sugiere", "cierra"].includes(g.fase)) return "mal"; if (![x.s, x.arma, x.l].every(c => TODAS.includes(c)) || x.s[0] !== "s" || x.arma[0] !== "a" || x.l[0] !== "l") return "elige3"; const ok = x.s === g.sol.s && x.arma === g.sol.a && x.l === g.sol.l; ev(g, "acusa", id, { t: [x.s, x.arma, x.l], ok }); if (ok) { g.fin = { g: [id], sol: g.sol }; g.turno = null; return; }
        g.fuera.push(id); if (!this.vivos(g).length) { g.fin = { g: [], sol: g.sol }; g.turno = null; return; } this.pasa(g); return;
      }
      if (x.a === "fin") { if (!["sugiere", "cierra"].includes(g.fase)) return "mal"; ev(g, "acaba", id); this.pasa(g); return; } return "mal";
    },
    ensena(g, c) { const { id, de, t, no } = g.pre; g.vis[id][c] = de; g.mos = { id, de, c }; g.fase = "cierra"; ev(g, "muestra", id, { t, no, de }); },
    sabe(g, id) { // lo que se puede deducir solo con lo que vio este jugador
      const no = {}, due = {}, J = g.orden, tapada = !!g.occ4 && Object.values(g.occ4).some(c => !g.vis[id][c]); for (const c of TODAS) no[c] = new Set(); const es = (c, p) => { if (due[c]) return false; due[c] = p; return true; }; g.man[id].forEach(c => es(c, id)); for (const c in g.vis[id]) es(c, g.vis[id][c]); for (const c of TODAS) if (due[c] !== id) no[c].add(id); for (const c of g.nad) J.forEach(p => no[c].add(p));
      const N = Object.fromEntries(J.map(i => [i, g.man[i].length])); let k = 1; while (k) { k = 0; for (const L of g.log) { for (const p of L.no) for (const c of L.t) if (!no[c].has(p)) { no[c].add(p); k = 1; } if (L.de && g.man[L.de]) { const q = L.t.filter(c => !no[c].has(L.de) && (!due[c] || due[c] === L.de)); if (q.length === 1 && es(q[0], L.de)) k = 1; } } for (const p of J) { const l = TODAS.filter(c => due[c] === p).length; if (l === N[p]) for (const c of TODAS) if (due[c] !== p && !no[c].has(p)) { no[c].add(p); k = 1; } }
        for (const t of "sal") { const C = TODAS.filter(c => c[0] === t), l = C.filter(c => !due[c]); if (!C.some(c => due[c] === "sol")) { const s = l.length === 1 ? l[0] : !tapada && l.find(c => J.every(p => no[c].has(p))); if (s) { due[s] = "sol"; k = 1; for (const c of C) if (c !== s) no[c].add("sol"); } } } }
      const sol = t => TODAS.find(c => c[0] === t && due[c] === "sol"); return { due, sol: { s: sol("s"), a: sol("a"), l: sol("l") }, libres: t => sol(t) ? [sol(t)] : TODAS.filter(c => c[0] === t && !due[c]) };
    },
    solo(g, id, az) {
      if (g.fase === "muestra") { const k = g.pre.c.find(c => g.vis[g.pre.id][c]) || uno(g.pre.c, az); return this.ensena(g, k); } if (g.fase === "pmuestra") { const l = this.ocultas(g, id); return this.mover(g, id, { a: "mostrar", c: l.find(c => g.orden.every(i => i === id || g.vis[i][c])) || l.find(c => g.vis[g.turno][c]) || uno(l, az) }, az); } const K = this.sabe(g, id), h = this.hab(g, id), S1 = K.sol;
      if (g.fase === "pista") { const P = g.pista; if (P.k === "testigo") { const f = i => this.ocultas(g, i).filter(c => !g.vis[id][c]).length, m = Math.max(...P.op.map(f)); return this.mover(g, id, { a: "pista", de: uno(P.op.filter(i => f(i) === m), az) }, az); } const l = P.op.filter(c => K.libres(P.k[4]).includes(c) && !K.due[c]); return this.mover(g, id, { a: "pista", c: uno(l.length ? l : P.op, az) }, az); }
      if (h != null && S1.s && S1.a && S1.l && ["inicio", "sugiere", "cierra"].includes(g.fase)) return this.mover(g, id, { a: "acusar", s: S1.s, arma: S1.a, l: S1.l }, az); if (g.fase === "cierra") return this.mover(g, id, { a: "fin" }, az);
      const L = K.libres("l"), porver = r => !!(g.occ4 && g.occ4[r] && !g.vis[id][g.occ4[r]]), buena = r => L.includes("l" + r) && !S1.l && !(g.occ4 && g.log.some(l => l.id === id && l.t[2] === "l" + r)) || porver(r), pide = () => { const f = t => { const l = K.libres(t); return l.length === 1 && g.man[id].some(c => c[0] === t) && az(3) === 0 ? uno(g.man[id].filter(c => c[0] === t), az) : uno(l, az); }; return this.mover(g, id, { a: "sugerir", s: f("s"), arma: f("a") }, az); };
      if (g.fase === "sugiere") return pide(); if (g.fase === "inicio") { if (h != null && this.puede(g, id) && (buena(h) || !ESQ.some(porver) && S1.l && (!S1.s || !S1.a) && (S1.l === "l" + h || g.man[id].includes("l" + h)))) return pide(); const tr = h != null && (PAS[h] || []).filter(buena); if (tr && tr.length) return this.mover(g, id, { a: "pasadizo", r: uno(tr, az) }, az); const pu = h != null && DIR[h].filter(buena); if (pu && pu.length) return this.mover(g, id, { a: "puerta", r: uno(pu, az) }, az); return this.mover(g, id, { a: "tirar" }, az); }
      const hs = g.al.filter(p => p < 0), q = hs.filter(p => buena(-1 - p)); if (q.length) return this.mover(g, id, { a: "ir", p: uno(q, az) }, az); if (S1.l && hs.length || hs.length && az(3) === 0) return this.mover(g, id, { a: "ir", p: uno(hs, az) }, az);
      const lejos = p => { const H = alcance(p, 99, this.occ(g, id)).H, algo = Object.keys(H).some(r => buena(+r)); return Math.min(99, ...Object.keys(H).filter(r => !algo || buena(+r)).map(r => H[r])); }, C = g.al.filter(p => p >= 0).map(p => [p, lejos(p)]).sort((a, b) => a[1] - b[1]); return this.mover(g, id, { a: "ir", p: C.length ? C[0][0] : g.al[0] }, az);
    },
    salir(g, id) { const m = g.man[id], t = g.turno === id; if (g.fase === "pmuestra" && g.pista.de === id) this.mover(g, id, { a: "mostrar", c: this.ocultas(g, id)[0] }); if (g.fase === "muestra" && g.pre.de === id) { this.ensena(g, g.pre.c[0]); } if (t) this.pasa(g); g.orden = g.orden.filter(i => i !== id); g.fuera = g.fuera.filter(i => i !== id); delete g.man[id]; delete g.vis[id]; m.forEach(c => this.publica(g, c, "pub")); g.log = g.log.map(l => ({ ...l, no: l.no.filter(i => i !== id), de: l.de === id ? null : l.de })).filter(l => l.id !== id && l.de); delete g.ini[id]; delete g.nov[id]; for (const a in g.nov) if (g.nov[a][1] === id) delete g.nov[a]; if (g.pista) { const P = g.pista; if (P.de === id) P.de = null; if (P.to) P.to = P.to.filter(q => q[1] !== id); if (P.iz) for (const a in P.iz) if (P.iz[a][1] === id) delete P.iz[a]; } if (g.fase === "pista" && !t) { const P = g.pista; P.op = P.op.filter(q => P.k === "testigo" ? q !== id : !g.pub.includes(q)); if (!P.op.length) { delete P.op; this.anda(g, g.turno); } } if (!this.vivos(g).length) { g.fin = { g: [], sol: g.sol }; g.turno = null; } ev(g, "sale", id, { n: m.length }); },
    ver(g, id) { const yo = !!g.man[id], { ve, ...e } = g.ev, P = g.pista, pi = P && { k: P.k, c: P.c, de: P.de, nadie: P.nadie, to: P.to, sec: P.iz && P.iz[id] || null, op: id === g.turno ? P.op : null }; if (ve && ve.id === id) e.ve = ve.c; const h = yo ? this.hab(g, id) : null;
      return { orden: g.orden, per: g.per, pos: g.pos, turno: g.turno, fase: g.fase, dado: g.dado, al: g.turno === id && g.fase === "mueve" ? g.al : null, np: g.np, pista: pi, man: yo ? [...g.man[id]].sort() : null, vis: yo ? g.vis[id] : {}, pub: g.pub, cu: Object.fromEntries(g.orden.map(i => [i, g.man[i].length])), fuera: g.fuera, log: g.log, ev: e, fin: g.fin, hab: h, pas: h != null && PAS[h] ? PAS[h] : null, pue: h != null && DIR[h].length ? DIR[h] : null, puede: yo && this.puede(g, id), arm: g.arm, ini: g.ini, nad: g.nad, nov: yo && g.nov[id] || null, q: g.q, tb: g.tb, pre: g.fase === "muestra" ? { id: g.pre.id, de: g.pre.de, t: g.pre.t, c: g.pre.de === id ? g.pre.c : null } : null, mos: g.mos && (g.mos.id === id || g.mos.de === id) ? g.mos : null, dosj: !!g.occ4 }; }
  };

  /* ================= Escalera de palabras ================= */
  // Una letra por paso, siempre palabras reales y sin repetir ninguna. reto: una persona, sin reloj, no se deshace. carrera: todos el mismo reto, sin pistas, y cada deshacer suma un paso. pasala: una sola escalera que va de mano en mano
  const SOP = typeof module !== "undefined" ? require("./sopas") : SOPAS;
  const SUD = typeof module !== "undefined" ? require("./sudokus") : SUDOKUS;
  const DI = typeof module !== "undefined" ? require("./dicc") : DICC, ABC = [..."abcdefghijklmnñopqrstuvwxyz"], esL = c => typeof c === "string" && ABC.includes(c), cam = (w, i, c) => w.slice(0, i) + c + w.slice(i + 1), difs = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) n += a[i] !== b[i]; return n; };
  const veci = (w, Z, no) => { const L = []; for (let i = 0; i < w.length; i++) for (const c of ABC) if (c !== w[i]) { const q = cam(w, i, c); if (Z.has(q) && !(no && no.includes(q))) L.push(q); } return L; };
  const camino = (a, b, no, Z = DI.com(a.length)) => { // la ruta más corta con palabras conocidas, sin pasar por las que ya salieron
    if (a === b) return [a]; const p = { [a]: 0 }, q = [a], R = DI.rango(a.length); for (const w of q) { if (difs(w, b) === 1) { const r = [b]; for (let x = w; x; x = p[x]) r.unshift(x); return r; } for (const v of veci(w, Z, no).sort((a, b) => R[a] - R[b])) if (!(v in p)) { p[v] = w; q.push(v); } } return null;
  };
  const RANGO = { 1: [3, 4], 2: [5, 6], 3: [7, 9] };
  const saleReto = (n, d, az) => { const L = DI.sal(n), Z = DI.com(n), [x, y] = RANGO[d] || RANGO[2]; for (let k = 0; k < 60; k++) { const a = uno(L, az), S0 = { [a]: 0 }, q = [a], s = new Set(L); let C = []; for (const w of q) { if (S0[w] >= y) break; for (const v of veci(w, Z)) if (!(v in S0)) { S0[v] = S0[w] + 1; q.push(v); if (S0[v] >= x && s.has(v) && difs(a, v) >= Math.min(n, 3)) C.push(v); } } if (C.length) { const b = uno(C, az); return [a, b]; } } return n === 4 ? ["lobo", "gato"] : ["nieve", "fuego"]; };
  const escalera = { ...base, min: 2, max: 12, abierto: true, cfg: { m: "carrera", l: 4, d: 2, lim: 180, s: 15, c: 2 }, ops: { m: ["carrera", "pasala"], l: [4, 5], d: [1, 2, 3], lim: [120, 180, 300], s: [10, 15, 20], c: [1, 2, 3] },
    crear(ids, cfg, az, reto) {
      const g = { m: cfg.m || "carrera", n: cfg.l === 5 ? 5 : 4, orden: [...ids], turno: null, fin: null };
      if (g.m === "pasala") { Object.assign(g, { us: [], ca: Object.fromEntries(ids.map(i => [i, 0])), max: cfg.c || 2, seg: cfg.s || 15, k: 0, fase: "juega", turno: uno(ids, az) }); this.nueva(g, az); ev(g, "abre", g.turno); return g; }
      const [a, b] = g.m === "reto" && Array.isArray(reto) ? reto : saleReto(g.n, cfg.d, az); g.n = a.length; g.a = a; g.b = b; g.sol = camino(a, b); g.par = g.sol.length - 1; g.k = 0; g.ms = 0; g.lim = (cfg.lim || 180) * 1000; g.pis = g.m === "reto" && !cfg.dia ? 1 : 0; if (g.m === "reto" && reto && reto[2]) g.rep = 1; g.j = Object.fromEntries(ids.map(i => [i, { l: [a], mej: null, ya: false, p: 0, d: 0 }])); ev(g, "abre", null); return g; // pis: pistas que se pueden pedir. rep: reto repetido, ya se vio la solución
    },
    // ---- pásala
    nueva(g, az) { const Z = DI.com(g.n), L = mez(DI.sal(g.n), az).filter(w => !g.us.includes(w)); g.w = L.find(w => veci(w, Z, g.us).length >= (g.n === 5 ? 4 : 6)) || L.find(w => veci(w, DI.todas(g.n), g.us).length > 1) || L[0]; g.us.push(g.w); g.cad = [{ w: g.w }]; g.k++; },
    quedan: g => g.orden.filter(i => g.ca[i] < g.max),
    cae(g, id, az) { const Z = DI.com(g.n); g.ca[id]++; g.fase = "cae"; g.k++; const R = DI.rango(g.n), L = veci(g.w, Z, g.us).sort((a, b) => R[a] - R[b]), dif = []; for (const w of L) { const i = [...w].findIndex((c, z) => c !== g.w[z]); if (dif.filter(x => x.i === i).length < 2) dif.push({ w, i }); } ev(g, "cae", id, { w: g.w, op: dif.map(x => x.w).slice(0, 3), sin: !L.length, out: g.ca[id] >= g.max }); this.acaba(g); },
    acaba(g) { const q = this.quedan(g); if (q.length < 2) { g.fin = { g: q }; } },
    vivos(g) { return g.m === "pasala" ? this.quedan(g) : g.orden; }, largo: g => g.m === "carrera", // si alguien se va, el reloj de todos no vuelve a empezar
    quien: g => g.fin || g.m !== "pasala" || g.fase !== "juega" ? [] : [g.turno],
    auto: g => g.fin ? 0 : g.m === "reto" ? 0 : g.m === "carrera" ? g.lim : g.fase === "cae" ? 6500 : g.seg * 1000 + 2000, // dos segundos de gracia mientras pasa el celular
    clave: g => g.m + (g.fase || "") + g.k,
    tic(g, az) { if (g.m === "carrera") return this.cierra(g); if (g.fase === "juega") return this.cae(g, g.turno, az); g.turno = sig(g.orden, g.turno, i => g.ca[i] < g.max); g.fase = "juega"; this.nueva(g, az); ev(g, "otra", g.turno); },
    // ---- carrera y reto
    cierra(g) { const M = i => g.j[i].mej, L = g.orden.filter(M).sort((a, b) => M(a).n - M(b).n || (M(a).d || 0) - (M(b).d || 0) || M(a).ms - M(b).ms); /* deshacer no sirve para empatar: con la misma cuenta gana quien deshizo menos */ g.fin = { g: L.slice(0, 1), L }; ev(g, "cierra", null); },
    error(w, l, n) { return !DI.todas(n).has(w) ? "noexiste" : l.includes(w) ? "repe" : null; },
    mover(g, id, x, az, tr = 0) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id)) return "miras"; const le = x.a === "letra"; if (le && (!Number.isInteger(x.i) || x.i < 0 || x.i >= g.n || !esL(x.c))) return "mal";
      if (g.m === "pasala") {
        if (x.a === "seguir") return g.fase === "cae" ? this.tic(g, az) : "mal"; if (!le) return "mal"; if (g.fase !== "juega" || g.turno !== id) return "noturno"; if (g.w[x.i] === x.c) return "misma"; const w = cam(g.w, x.i, x.c), e = this.error(w, g.us, g.n); if (e) return e;
        const de = g.w; g.w = w; g.us.push(w); g.cad.push({ w, id }); g.turno = sig(g.orden, id, i => g.ca[i] < g.max); g.k++; const o = ev(g, "paso", id, { w, de, i: x.i });
        if (!veci(w, DI.todas(g.n), g.us).length) { this.nueva(g, az); o.tranca = 1; o.nw = g.w; } return; // si nadie podría seguir, no cae nadie: sale otra palabra
      }
      const j = g.j[id], u = j.l.at(-1); if (j.ya || u === g.b) return u === g.b ? "yalle" : "tarde";
      if (le) {
        if (u[x.i] === x.c) return "misma"; const w = cam(u, x.i, x.c), e = this.error(w, j.l, g.n); if (e) return e; j.l.push(w); const o = ev(g, w === g.b ? "llega" : "paso", id, { w, i: x.i });
        if (w === g.b) { // llegar es definitivo: volver a empezar sería deshacer todo sin pagarlo
          const d = j.d || 0, n = j.l.length - 1 + d; o.ps = n; j.mej = { n, d, ms: g.ms + tr, l: [...j.l] }; j.ya = true; if (g.m === "reto" || g.orden.every(i => g.j[i].ya)) return this.cierra(g), void Object.assign(g.ev, { k: "llega", id, w, i: x.i, ps: n });
          if (!g.pri) { g.pri = id; g.ms += tr; g.k++; g.lim = Math.max(1000, Math.min(g.lim - tr, 60000)); o.pri = 1; } // llegó el primero: un minuto para los demás
        } return;
      }
      if (x.a === "atras") { if (g.m !== "carrera") return "sinatras"; if (j.l.length < 2) return "nada"; j.l.pop(); j.d = (j.d || 0) + 1; ev(g, "atras", id); return; } // el paso borrado se sigue contando
      if (x.a === "pista") { if (!g.pis) return "sinpista"; if (j.p >= g.pis) return "yapista"; const r = camino(u, g.b, j.l) || camino(u, g.b, j.l, DI.todas(g.n)); if (!r) return "sinruta"; j.p++; ev(g, "pista", id, { i: [...u].findIndex((c, z) => c !== r[1][z]) }); return; } // dice qué letra cambiar
      if (x.a === "listo") { j.ya = true; ev(g, "listo", id); if (g.m === "reto" || g.orden.every(i => g.j[i].ya)) this.cierra(g); return; } return "mal";
    },
    solo(g, id, az) { if (g.m !== "pasala" || g.turno !== id) return; const L = veci(g.w, DI.com(g.n), g.us); if (!L.length || !az(4)) return this.cae(g, id, az); const w = uno(L, az), i = [...w].findIndex((c, z) => c !== g.w[z]); this.mover(g, id, { a: "letra", i, c: w[i] }, az); },
    salir(g, id, az) {
      const t = g.turno === id; if (g.m === "pasala") { if (t) g.turno = sig(g.orden, id, i => i !== id && g.ca[i] < g.max); g.orden = g.orden.filter(i => i !== id); delete g.ca[id]; ev(g, "sale", id); this.acaba(g); if (t && !g.fin) { g.k++; if (g.fase === "cae") { g.fase = "juega"; this.nueva(g, az); } } return; }
      g.orden = g.orden.filter(i => i !== id); delete g.j[id]; ev(g, "sale", id); if (g.orden.length && g.orden.every(i => g.j[i].ya)) this.cierra(g);
    },
    ver(g, id) {
      const b = { m: g.m, n: g.n, orden: g.orden, turno: g.turno, ev: g.ev, fin: g.fin, k: g.k }; if (g.m === "pasala") return { ...b, w: g.w, cad: g.cad.slice(-12), us: g.us, tot: g.us.length, ca: g.ca, max: g.max, seg: g.seg, fase: g.fase };
      const mia = g.j[id], e = g.ev, o = e.id != null && e.id !== id && !g.fin ? { ...e, w: undefined, i: undefined } : e; // las palabras de los demás no se ven hasta el final
      return { ...b, ev: o, a: g.a, b: g.b, par: g.par, lim: g.lim, pri: g.pri || null, pis: g.pis || 0, rep: g.rep || 0, yo: mia ? { l: mia.l, mej: mia.mej, ya: mia.ya, p: mia.p, d: mia.d || 0, sin: !g.fin && !mia.ya && !veci(mia.l.at(-1), DI.todas(g.n), mia.l).length } : null, sol: g.fin ? g.sol : null, r: Object.fromEntries(g.orden.map(i => { const q = g.j[i]; return [i, { n: q.l.length - 1 + (q.d || 0), f: difs(q.l.at(-1), g.b), mej: q.mej ? g.fin ? q.mej : { n: q.mej.n } : null, ya: q.ya }]; })) };
    }
  };

  /* ================= Seis intentos ================= */
  // 2: esa letra va ahí. 1: está, pero en otro lugar. 0: no está. Las repetidas se cuentan una por una
  const marca = (w, s) => { const m = Array(w.length).fill(0), q = {}; for (let i = 0; i < s.length; i++) if (w[i] === s[i]) m[i] = 2; else q[s[i]] = (q[s[i]] || 0) + 1; for (let i = 0; i < w.length; i++) if (!m[i] && q[w[i]] > 0) { m[i] = 1; q[w[i]]--; } return m; };
  const seis = { ...base, min: 2, max: 12, cfg: { lim: 300, v: 1 }, ops: { lim: [180, 300, 480], v: [1, 2] },
    // m: "solo" (una persona), "ronda" (un celular: uno escribe y los demás prueban), "sala" (todos la misma palabra)
    crear(ids, cfg, az, w) { const g = { m: cfg.m || "sala", orden: [...ids], turno: null, fin: null, k: 0 }; if (g.m === "ronda") { Object.assign(g, { pt: Object.fromEntries(ids.map(i => [i, 0])), cola: Array.from({ length: cfg.v || 1 }, () => ids).flat(), us: [] }); g.tot = g.cola.length; this.ronda(g); return g; } g.w = g.m === "solo" && DI.todas(5).has(w) ? w : uno(DI.sec(), az); g.ms = 0; g.lim = (cfg.lim || 300) * 1000; g.j = Object.fromEntries(ids.map(i => [i, { l: [], ok: false, ms: 0 }])); ev(g, "abre", null); return g; },
    ronda(g) { g.esc = g.cola.shift(); g.turno = g.esc; g.fase = "escribe"; g.l = []; g.w = null; g.gan = null; g.k++; ev(g, "ronda", g.esc); },
    largo: () => true, tapa: g => g.fase === "escribe", // solo quien escribe la palabra tiene algo que esconder
    quien: g => g.fin || g.m !== "ronda" || g.fase === "muestra" ? [] : [g.turno], auto: g => g.m === "sala" && !g.fin ? g.lim : 0, clave: g => g.m + (g.fase || "") + g.k,
    tic(g) { if (g.m === "sala") this.cierra(g); },
    cierra(g) { const L = g.orden.filter(i => g.j[i].ok).sort((a, b) => g.j[a].l.length - g.j[b].l.length || g.j[a].ms - g.j[b].ms); g.fin = { g: L.slice(0, 1), L }; const e = g.ev; ev(g, g.m === "solo" ? e.k : "cierra", g.m === "solo" ? e.id : null, g.m === "solo" ? { w: e.w, r: e.r, ok: e.ok } : {}); },
    acabo: (g, i) => g.j[i].ok || g.j[i].ya || g.j[i].l.length >= 6,
    mover(g, id, x, az, tr = 0) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id)) return "miras"; if (x.a === "seguir") { if (g.m !== "ronda" || g.fase !== "muestra") return "mal"; if (g.cola.length) return this.ronda(g); const m = Math.max(...Object.values(g.pt)); g.fin = { g: g.orden.filter(i => g.pt[i] === m && m) }; g.turno = null; return; }
      if (x.a === "listo" && g.m !== "ronda") { if (this.acabo(g, id)) return "tarde"; g.j[id].ya = true; ev(g, "listo", id); if (g.orden.every(i => this.acabo(g, i))) this.cierra(g); return; }
      const w = x.w; if (typeof w !== "string" || w.length !== 5 || ![...w].every(esL)) return "faltan5"; if (!DI.todas(5).has(w)) return "noexiste";
      if (x.a === "secreta") { if (g.m !== "ronda" || g.fase !== "escribe" || g.esc !== id) return "noturno"; if (g.us.includes(w)) return "yafue"; g.w = w; g.us.push(w); g.fase = "prueba"; g.turno = sig(g.orden, id); g.k++; ev(g, "escrita", id); return; }
      if (x.a !== "prueba") return "mal";
      if (g.m === "ronda") {
        if (g.fase !== "prueba" || g.turno !== id) return "noturno"; if (g.l.some(q => q.w === w)) return "repe"; const ok = w === g.w; g.l.push({ w, id }); g.k++; ev(g, "prueba", id, { w, r: marca(w, g.w), ok }); if (ok) { g.pt[id]++; g.gan = id; g.fase = "muestra"; } else if (g.l.length >= 6) { g.pt[g.esc]++; g.gan = g.esc; g.fase = "muestra"; g.ev.nadie = 1; } else g.turno = sig(g.orden, id, i => i !== g.esc); return;
      }
      const j = g.j[id]; if (this.acabo(g, id)) return "tarde"; if (j.l.includes(w)) return "repe"; j.l.push(w); j.ok = w === g.w; j.ms = g.ms + tr; ev(g, "prueba", id, { w, r: marca(w, g.w), ok: j.ok, f: j.l.length }); if (g.orden.every(i => this.acabo(g, i))) return this.cierra(g); if (j.ok && !g.pri) { g.pri = id; g.ms += tr; g.k++; g.lim = Math.max(1000, Math.min(g.lim - tr, 90000)); g.ev.pri = 1; }
    },
    solo() {},
    salir(g, id) { g.orden = g.orden.filter(i => i !== id); if (g.j) delete g.j[id]; ev(g, "sale", id); if (g.m === "sala" && g.orden.length && g.orden.every(i => this.acabo(g, i))) this.cierra(g); },
    ver(g, id) {
      const b = { m: g.m, orden: g.orden, turno: g.turno, ev: g.ev, fin: g.fin, k: g.k, fase: g.fase || null }; if (g.m === "ronda") return { ...b, esc: g.esc, l: g.l.map(q => ({ ...q, r: marca(q.w, g.w) })), pt: g.pt, ron: g.tot - g.cola.length, tot: g.tot, gan: g.gan, w: g.fase === "muestra" || g.fin ? g.w : null };
      const e = g.ev, o = e.id != null && e.id !== id && !g.fin ? { ...e, w: undefined } : e, yo = g.j[id]; return { ...b, ev: o, lim: g.lim, pri: g.pri || null, yo: yo ? { l: yo.l.map(w => ({ w, r: marca(w, g.w) })), ok: yo.ok, ya: !!yo.ya } : null, w: g.fin || yo && yo.ok ? g.w : null, r: Object.fromEntries(g.orden.map(i => { const q = g.j[i]; return [i, { l: q.l.map(w => g.fin ? { w, r: marca(w, g.w) } : { r: marca(w, g.w) }), ok: q.ok, fn: this.acabo(g, i), ms: g.fin ? q.ms : 0 }]; })) };
    }
  };
  /* ================= Respuesta popular ================= */
  // Todos responden lo mismo con una sola palabra, en secreto. Cada quien gana un punto por cada persona que puso lo mismo.
  // Dos palabras son "la misma" aunque cambien las tildes, el plural o el diminutivo, o si son dos nombres de lo mismo (IGUAL). Lo demás lo decide el grupo: "juntar"
  const IGUAL = "refri refrigerador refrigeradora nevera frigider frigo|tele tv television televisor|compu pc computadora computador ordenador|bici bicicleta|moto motocicleta|foto fotografia|cole colegio|carro auto coche automovil|bus omnibus autobus|celu cel celular|cumple cumpleaños|profe profesor profesora maestro maestra|poli policia tombo|peli pelicula|sanguche sandwich emparedado|champu shampoo|yogur yogurt|setiembre septiembre|ceviche cebiche seviche|doctor doctora medico medica|mama mami madre mamita|papi papito padre|bebe bebito nene|abuela abuelita|abuelo abuelito|quehaceres tareas|plata dinero|chela cerveza|zancudo mosquito|cancha canchita|panty panties|uni universidad|depa departamento apartamento|refresco gaseosa soda|wifi internet|gato gatito michi|chancho cerdo puerco|resfrio resfriado|gripe gripa|mechero encendedor|gafas lentes anteojos|bolso cartera|zapatilla tenis|fiaca flojera pereza|tapaboca mascarilla barbijo".split("|").map(l => l.split(" "));
  const llana = w => String(w).toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");
  const limpia = t => typeof t !== "string" ? "" : t.slice(0, 60).normalize("NFC").toLowerCase().replace(/[^a-záéíóúüñ0-9\- ]/g, " ").replace(/\s+/g, " ").trim().replace(/^(el|la|los|las|un|una|unos|unas|mi|mis|su|sus|tu|tus) (?=\S)/, "").slice(0, 24);
  const raices = t => { // todas las formas a las que se puede reducir: si dos palabras comparten una, son la misma
    const w = llana(t), L = new Set([w]), una = q => { if (q.length > 3 && /[aeiou]s$/.test(q)) L.add(q.slice(0, -1)); if (q.length > 4 && /[^aeiou]es$/.test(q)) { L.add(q.slice(0, -2)); if (q.endsWith("ces")) L.add(q.slice(0, -3) + "z"); } }; una(w);
    for (const q of [...L]) if (q.length > 5 && /it[oa]$/.test(q) && !/^(burrito|palito|mosquito|visita|favorit|señorit|infinit|margarit|cabrit|granit|bonit|maldit|exquisit|gratuit|requisit|deposit|transit)/.test(q)) { const f = q.at(-1), b = q.slice(0, -3); L.add(b + f); if (b.endsWith("c")) L.add(b.slice(0, -1)), L.add(b.slice(0, -1) + "z" + f), L.add(b.slice(0, -1) + "e"); if (b.endsWith("qu")) L.add(b.slice(0, -2) + "c" + f); if (b.endsWith("gu")) L.add(b.slice(0, -2) + "g" + f); }
    IGUAL.forEach((G, i) => { if ([...L].some(q => G.includes(q))) L.add("#" + i); }); return L;
  };
  const iguales = (a, b) => { const A = raices(a); for (const q of raices(b)) if (A.has(q)) return true; return false; };
  const popular = { ...base, min: 3, max: 12, cfg: { n: 8, s: 45 }, ops: { n: [5, 8, 12], s: [30, 45, 60] }, conMazo: true,
    mazoOk: x => Array.isArray(x) && x.length >= 12 && x.length <= 40 && x.every(w => typeof w === "string" && w.length > 4 && w.length < 90),
    crear(ids, cfg, az, mazo) { const g = { orden: [...ids], uno: !!cfg.uno, p0: Object.fromEntries(ids.map(i => [i, 0])), tot: cfg.n || 8, seg: cfg.s || 45, mazo: [...mazo].slice(0, cfg.n || 8), k: 0, nv: 0, turno: null, fin: null, top: null }; g.tot = g.mazo.length; this.otra(g); return g; },
    otra(g) { g.k++; g.q = g.mazo[g.k - 1]; g.r = {}; g.gr = []; g.vo = null; g.vis = []; g.li = []; g.fase = "escribe"; g.turno = g.uno ? g.orden[(g.k - 1) % g.orden.length] : null; ev(g, "pregunta", null); },
    faltan: g => g.orden.filter(i => g.r[i] == null), // quien no sabe qué poner manda una respuesta vacía: ya respondió
    quien(g) { return g.fin ? [] : g.fase === "escribe" ? g.uno ? [g.turno] : this.faltan(g) : g.fase === "voto" ? g.orden.filter(i => g.vo.v[i] == null) : []; },
    tapa: g => g.fase === "escribe", largo: () => true, clave: g => `${g.fase}${g.k}.${g.nv}`,
    auto: g => g.fin || g.uno ? 0 : g.fase === "escribe" ? g.seg * 1000 : g.fase === "voto" ? 15000 : 45000,
    tic(g) { if (g.fase === "escribe") { this.faltan(g).forEach(i => g.r[i] = ""); this.abre(g); } else if (g.fase === "voto") this.cuenta(g); else this.sigue(g); },
    abre(g) { // las respuestas se juntan solas cuando son la misma palabra
      const G = []; for (const i of g.orden) { const t = g.r[i]; if (!t) continue; const J = G.filter(q => q.w.some(w => iguales(w, t))); if (!J.length) { G.push({ w: [t], ids: [i] }); continue; } const a = J[0]; for (const b of J.slice(1)) { a.w.push(...b.w); a.ids.push(...b.ids); G.splice(G.indexOf(b), 1); } a.w.push(t); a.ids.push(i); }
      g.gr = G.map((q, k) => ({ ...q, k })); g.fase = "muestra"; g.turno = null; this.ordena(g); ev(g, "muestra", null);
    },
    ordena(g) { for (const q of g.gr) { const rz = w => [...raices(w)].filter(x => x[0] !== "#"), n = {}, L = [...new Set(q.w)]; for (const w of L) { const A = rz(w); n[w] = q.w.filter(z => rz(z).some(r => A.includes(r))).length * 100 + q.w.filter(z => z === w).length; } q.v = L.sort((a, b) => n[b] - n[a]); } // primero, la que más gente escribió
      g.gr.sort((a, b) => b.ids.length - a.ids.length || a.k - b.k); },
    gana: (g, i) => { const q = g.gr.find(q => q.ids.includes(i)); return q ? q.ids.length - 1 : 0; },
    junta(g, x, y) { const a = g.gr.find(q => q.k === x), b = g.gr.find(q => q.k === y); a.w.push(...b.w); a.ids.push(...b.ids); g.gr = g.gr.filter(q => q !== b); this.ordena(g); return a; },
    cuenta(g) { const V = Object.values(g.vo.v), si = V.filter(x => x === 1).length, no = V.filter(x => x === 0).length, { x, y, tx, ty, por } = g.vo; g.vo = null; g.fase = "muestra"; g.nv++; g.li = []; const ok = si > no; if (ok) this.junta(g, x, y); ev(g, ok ? "junto" : "nojunto", null, { x: ok ? x : null, tx, ty, si, no, por }); }, // el empate es no
    sigue(g) { for (const i of g.orden) g.p0[i] += this.gana(g, i); const t = g.gr[0]; if (t && t.ids.length > 1 && (!g.top || t.ids.length / g.orden.length > g.top.n / g.top.de)) g.top = { w: t.v[0], q: g.q, n: t.ids.length, de: g.orden.length }; if (g.k < g.tot) return this.otra(g); const m = Math.max(...g.orden.map(i => g.p0[i])); g.gr = []; g.fin = { g: m ? g.orden.filter(i => g.p0[i] === m) : [] }; },
    puso(g, id, t) { const n = g.r[id] != null; g.r[id] = t; const F = this.faltan(g); if (g.uno) { if (F.length) { g.turno = sig(g.orden, id, i => g.r[i] == null); return void ev(g, "puso", id); } g.turno = null; g.fase = "listos"; return void ev(g, "listos", null); } if (!F.length) return this.abre(g); ev(g, n ? "cambio" : "puso", id); },
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id) && !g.uno) return "miras";
      if (x.a === "puso" || x.a === "paso") { if (g.fase !== "escribe") return "tarde"; if (g.uno && g.turno !== id) return "noturno"; const t = x.a === "paso" ? "" : limpia(x.t); if (x.a === "puso" && !t) return "vacia"; if (/ /.test(t)) return "unapalabra"; return void this.puso(g, id, t); }
      if (x.a === "ver") { if (!g.uno || g.fase !== "listos") return "mal"; return void this.abre(g); }
      if (x.a === "juntar") {
        if (g.fase !== "muestra") return "tarde"; const a = g.gr.find(q => q.k === x.x), b = g.gr.find(q => q.k === x.y); if (!a || !b || a === b) return "mal"; if (g.uno) { const [tx, ty] = [a.v[0], b.v[0]]; this.junta(g, a.k, b.k); g.nv++; return void ev(g, "junto", null, { x: a.k, tx, ty }); }
        const par = [a.k, b.k].sort((p, q) => p - q).join(); if (g.vis.includes(par)) return "yavotado"; g.vis.push(par); g.vo = { x: a.k, y: b.k, tx: a.v[0], ty: b.v[0], por: id, v: { [id]: 1 } }; g.fase = "voto"; g.nv++; ev(g, "propone", id, { tx: a.v[0], ty: b.v[0] }); return;
      }
      if (x.a === "voto") { if (g.fase !== "voto") return "tarde"; if (g.vo.v[id] != null) return "yavoto"; if (x.s !== 0 && x.s !== 1) return "mal"; g.vo.v[id] = x.s; ev(g, "voto", id); if (g.orden.every(i => g.vo.v[i] != null)) this.cuenta(g); return; }
      if (x.a === "listo") { if (g.fase !== "muestra" || g.uno) return "tarde"; if (g.li.includes(id)) return "yalisto"; g.li.push(id); ev(g, "listo", id); if (g.orden.every(i => g.li.includes(i))) this.sigue(g); return; }
      if (x.a === "seguir") { if (g.fase !== "muestra") return "tarde"; return void this.sigue(g); } return "mal";
    },
    solo(g, id) { if (g.fase === "escribe" && g.r[id] == null) this.puso(g, id, ""); else if (g.fase === "voto" && g.vo.v[id] == null) { g.vo.v[id] = -1; if (g.orden.every(i => g.vo.v[i] != null)) this.cuenta(g); } }, // -1: no votó, no cuenta
    salir(g, id) {
      const t = g.turno === id; g.orden = g.orden.filter(i => i !== id); delete g.r[id]; delete g.p0[id]; g.li = g.li.filter(i => i !== id); g.gr = g.gr.map(q => ({ ...q, ids: q.ids.filter(i => i !== id) })).filter(q => q.ids.length); this.ordena(g); if (g.vo) { delete g.vo.v[id]; if (!g.gr.some(q => q.k === g.vo.x) || !g.gr.some(q => q.k === g.vo.y)) { g.vo = null; g.fase = "muestra"; g.nv++; } } ev(g, "sale", id); if (!g.orden.length) return;
      if (g.fase === "escribe" && !this.faltan(g).length) { if (g.uno) { g.turno = null; g.fase = "listos"; } else this.abre(g); } else if (t) g.turno = this.faltan(g)[0]; else if (g.fase === "voto" && g.orden.every(i => g.vo.v[i] != null)) this.cuenta(g); else if (g.fase === "muestra" && g.li.length && g.orden.every(i => g.li.includes(i))) this.sigue(g);
    },
    ver(g, id) { // mientras se escribe solo se sabe quién ya respondió; en la votación, quién ya votó
      const mu = ["muestra", "voto"].includes(g.fase); return { orden: g.orden, uno: g.uno, turno: g.turno, fase: g.fase, ev: g.ev, fin: g.fin, k: g.k, tot: g.tot, seg: g.seg, q: g.q, ya: g.orden.filter(i => g.r[i] != null), mia: id != null && !g.uno && g.r[id] != null ? g.r[id] : null, gr: mu ? g.gr.map(q => ({ k: q.k, v: q.v, ids: q.ids })) : [], sin: mu ? g.orden.filter(i => !g.r[i]) : [], pt: Object.fromEntries(g.orden.map(i => [i, g.p0[i] + (mu ? this.gana(g, i) : 0)])), li: g.li, vis: g.vis, vo: g.vo ? { x: g.vo.x, y: g.vo.y, tx: g.vo.tx, ty: g.vo.ty, por: g.vo.por, n: Object.keys(g.vo.v).length, yo: id != null && g.vo.v[id] != null ? g.vo.v[id] : null } : null, top: g.top };
    }
  };
  /* ================= Teléfono malogrado ================= */
  // Cada frase viaja de mano en mano: uno la dibuja, el siguiente dice qué ve, el siguiente dibuja eso, y así. Nadie sabe de dónde viene lo que le llega.
  // En sala hay una frase por persona y todas viajan a la vez; en un celular hay una sola. Los pasos son siempre pares: cada viaje termina en palabras.
  // Si el viaje alcanza para todo el grupo, cada quien dibuja su propia frase; si no, la primera en dibujarla es la siguiente persona. A nadie le toca dos veces la misma
  // Los dibujos van aparte (g.hj): pesan, y cada celular los recibe una sola vez y solo cuando le toca verlos
  const HOJA = /^[\x23-\x5b\x5d-\x7e]{1,9000}$/, dicho = t => typeof t !== "string" ? "" : t.slice(0, 200).normalize("NFC").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60).trim();
  const tele = { ...base, min: 3, max: 12, cfg: { s: 90, p: 6 }, ops: { s: [60, 90, 120], p: [4, 6, 12] }, conMazo: true,
    mazoOk: x => Array.isArray(x) && x.length >= 12 && x.length <= 40 && x.every(w => typeof w === "string" && w.length > 4 && w.length <= 60),
    crear(ids, cfg, az, mazo) {
      const n = ids.length, u = !!cfg.uno, T = Math.min(n % 2 ? n - 1 : n, u ? 12 : cfg.p || 6), q = T < n ? 1 : 0, k = u ? (cfg.ini || 0) % n : 0, ruta = c => Array.from({ length: T }, (_, s) => ids[(c + q + s) % n]);
      const g = { orden: [...ids], uno: u, seg: cfg.s || 90, T, cad: (u ? [k] : ids.map((_, c) => c)).map(c => ({ d: ids[c], r: ruta(c), l: [] })), mazo: mez([...new Set(mazo.map(dicho))], az).slice(0, u ? 1 : n), paso: 0, fase: "frase", ya: [], bo: {}, hj: {}, vi: 0, rc: 0, rs: 0, turno: null, fin: null }; g.turno = u ? g.cad[0].d : null; ev(g, "frase", g.turno); return g;
    },
    quien: g => g.fin ? [] : g.fase === "revela" ? g.uno ? [] : [g.turno] : g.uno ? [g.turno] : g.orden.filter(i => !g.ya.includes(i)),
    clave: g => `${g.fase}${g.paso}.${g.rc}.${g.rs}.${g.vi}${g.fase === "revela" && g.cad[g.rc].v != null ? "v" : ""}`, tapa: g => ["frase", "dibuja", "escribe"].includes(g.fase), largo: g => g.fase !== "revela",
    auto: g => g.fin ? 0 : g.uno ? g.fase === "dibuja" && g.vi ? g.seg * 1000 : 0 : g.fase === "frase" ? 45000 : g.fase === "dibuja" ? g.seg * 1000 : g.fase === "escribe" ? 45000 : 0,
    tope: g => g.fase === "revela" ? 60000 : 0, // hay tiempo para reírse; si quien muestra la frase se distrae, el viaje sigue
    va: (g, id) => g.cad.findIndex(c => g.paso ? c.r[g.paso - 1] === id : c.d === id), // la frase que tiene en las manos
    ult: (c, d) => { for (let i = c.l.length - 1; i >= 0; i--) if (d ? c.l[i].k === "d" : c.l[i].k !== "d" && c.l[i].t) return c.l[i]; return null; }, // lo último que se dibujó o se dijo
    cierra(g) { // todos entregaron, o se acabó el tiempo: cada hoja pasa a la siguiente persona
      g.cad.forEach((c, k) => { const id = g.paso ? c.r[g.paso - 1] : c.d, b = g.bo[id]; if (!g.orden.includes(id)) { if (!g.paso) c.l.push({ k: "f", id, t: g.mazo[k] }); return; } // quien se fue no deja nada: la hoja sigue de largo
        if (!g.paso) c.l.push({ k: "f", id, t: dicho(b) || g.mazo[k] }); else if (g.paso % 2) { const h = HOJA.test(b || "") ? `${k}.${g.paso}` : null; if (h) g.hj[h] = b; c.l.push({ k: "d", id, h }); } else c.l.push({ k: "a", id, t: dicho(b) || null }); });
      g.paso++; g.ya = []; g.bo = {}; g.vi = 0; if (g.paso > g.T) { g.fase = "revela"; g.rc = 0; g.rs = g.uno ? 0 : 1; this.llega(g); this.toca(g); return ev(g, "cadena", g.turno); } // en un celular, primero lo ponen al centro
      g.fase = g.paso % 2 ? "dibuja" : "escribe"; g.turno = g.uno ? g.cad[0].r[g.paso - 1] : null; ev(g, "paso", g.turno);
    },
    // Cómo llegó cada frase lo decide quien la empezó, porque dos frases distintas pueden decir lo mismo. v: 2 intacta, 1 más o menos, 0 se malogró
    hubo: c => c.l.some(q => q.k === "a" && q.t), igual: c => { const a = c.l[0].t, z = [...c.l].reverse().find(q => q.k !== "d" && q.t).t, l = t => llana(t).replace(/[^a-zñ0-9]/g, ""); return iguales(a, z) || l(a) === l(z) ? 2 : 0; }, // letra por letra: solo si esa persona se distrae
    juzga: g => g.fase === "revela" && !g.fin && g.rs >= g.cad[g.rc].l.length && g.cad[g.rc].v == null,
    llega(g) { const c = g.cad[g.rc]; if (this.juzga(g) && !this.hubo(c)) c.v = 0; }, // nadie supo qué decir: no hay nada que decidir
    decide(g, id, v) { g.cad[g.rc].v = v; ev(g, "juicio", id, { v }); },
    toca(g) { const d = g.cad[g.rc].d; g.turno = g.uno ? null : g.orden.includes(d) ? d : g.orden[g.rc % g.orden.length]; }, // quien empezó la frase la va mostrando
    pasa(g) { if (g.rs < g.cad[g.rc].l.length) { g.rs++; this.llega(g); return void ev(g, "muestra", g.turno); } if (this.juzga(g)) return void this.decide(g, null, this.igual(g.cad[g.rc])); if (g.rc < g.cad.length - 1) { g.rc++; g.rs = 1; this.llega(g); this.toca(g); return void ev(g, "cadena", g.turno); } g.turno = null; g.fin = { g: [] }; ev(g, "fin", null); },
    tic(g) { if (g.fase === "revela") this.pasa(g); else this.cierra(g); },
    listo(g, id) { g.ya.push(id); if (g.uno || g.orden.every(i => g.ya.includes(i))) this.cierra(g); else ev(g, "listo", id); },
    borra(g, id, v) { if (g.fin || g.fase === "revela" || !g.orden.includes(id) || g.ya.includes(id) || typeof v !== "string") return false; if (g.paso % 2 ? v !== "" && !HOJA.test(v) : v.length > 200) return false; g.bo[id] = v; return true; }, // lo que lleva hecho, por si se acaba el tiempo o se le corta la conexión
    mover(g, id, x) {
      if (g.fin) return "tarde"; if (!g.orden.includes(id)) return "miras";
      if (x.a === "pasa") { if (g.fase !== "revela") return "tarde"; if (!g.uno && g.turno !== id) return "noturno"; if (this.juzga(g)) return "juzga"; return void this.pasa(g); }
      if (x.a === "juzga") { if (!this.juzga(g)) return "tarde"; if (!g.uno && g.turno !== id) return "noturno"; if (![0, 1, 2].includes(x.v)) return "mal"; return void this.decide(g, id, x.v); }
      if (g.fase === "revela") return "tarde"; if (g.uno && g.turno !== id) return "noturno";
      if (x.a === "abre") { if (!g.uno || g.fase !== "dibuja" || g.vi) return "mal"; g.vi = 1; return void ev(g, "abre", id); }
      if (x.a === "sigo") { if (!g.ya.includes(id)) return "mal"; g.ya = quita(g.ya, id); return void ev(g, "sigo", id); }
      if (x.a !== "listo") return "mal"; if (x.p !== g.paso) return "tarde"; if (g.ya.includes(id)) return "yalisto"; // p: en qué paso lo hizo, para que un envío atrasado no caiga en la hoja siguiente
      if (g.paso % 2) { if (!HOJA.test(x.v || "")) return x.v ? "mal" : "hojavacia"; } else if (!dicho(x.v)) return "sinfrase"; g.bo[id] = x.v; this.listo(g, id);
    },
    solo(g, id) { if (g.fase === "revela") this.pasa(g); else if (!g.ya.includes(id) && g.orden.includes(id)) this.listo(g, id); },
    salir(g, id) {
      const t = g.turno === id; g.orden = quita(g.orden, id); g.ya = quita(g.ya, id); delete g.bo[id]; ev(g, "sale", id); if (!g.orden.length || g.fin) return;
      if (g.fase === "revela") { if (t) g.turno = g.orden[g.rc % g.orden.length]; } else if (g.orden.every(i => g.ya.includes(i))) this.cierra(g);
    },
    hojas(g, id) { // las que esta persona puede ver ahora
      const todo = c => c.l.filter(q => q.h).map(q => q.h); if (g.fin) return g.cad.flatMap(todo); if (g.fase === "revela") return [...g.cad.slice(0, g.rc).flatMap(todo), ...g.cad[g.rc].l.slice(0, g.rs).filter(q => q.h).map(q => q.h)];
      const k = g.fase === "escribe" && g.orden.includes(id) ? this.va(g, id) : -1, u = k < 0 ? null : this.ult(g.cad[k], 1); return u && u.h ? [u.h] : [];
    },
    ver(g, id) {
      const k = g.fase === "revela" || g.fin || !g.orden.includes(id) || g.uno && g.turno !== id ? -1 : this.va(g, id), c = g.cad[k], b = { orden: g.orden, uno: g.uno, turno: g.turno, fase: g.fase, ev: g.ev, fin: g.fin, paso: g.paso, T: g.T, seg: g.seg, ya: g.ya, vi: g.vi, n: g.cad.length };
      if (g.fin) return { ...b, album: g.cad.map(q => ({ d: q.d, l: q.l, v: q.v == null ? this.igual(q) : q.v })) }; if (g.fase === "revela") return { ...b, rc: g.rc, rs: g.rs, de: g.cad[g.rc].d, l: g.cad[g.rc].l.slice(0, g.rs), nl: g.cad[g.rc].l.length, jz: this.juzga(g), vd: g.cad[g.rc].v == null ? null : g.cad[g.rc].v, sg: g.rs < g.cad[g.rc].l.length ? g.cad[g.rc].l[g.rs].id : null }; // sg: de quién es la hoja que sigue
      if (!c) return b; const u = g.fase === "escribe" ? this.ult(c, 1) : null; return { ...b, tx: g.fase === "dibuja" ? this.ult(c).t : null, h: u ? u.h : null };
    }
  };
  /* ================= Sudoku ================= */
  // Los tableros salen de una base medida por las técnicas que piden (sudokus.js): fácil y medio se resuelven poniendo números uno por uno; el difícil pide pares, tríos o bloques. Ninguno obliga a adivinar.
  // De cada uno salen millones: cambiar los números entre sí, mover filas y columnas dentro de su banda o girar el tablero no cambia ni la dificultad ni que haya una sola solución
  const suerte = n => { let a = n >>> 0; return m => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % m; }; }; // sorteo con semilla: el mismo día da lo mismo en todos los celulares
  const VEC = Array.from({ length: 81 }, (_, i) => { const f = i / 9 | 0, c = i % 9, L = new Set(); for (let k = 0; k < 9; k++) L.add(f * 9 + k).add(k * 9 + c).add((f - f % 3 + (k / 3 | 0)) * 9 + c - c % 3 + k % 3); L.delete(i); return [...L]; });
  const resuelve = b => { // da la solución; con una base medida siempre hay una sola
    const g = [...b].map(Number), va = () => { let bi = -1, bl = null; for (let i = 0; i < 81; i++) if (!g[i]) { const u = VEC[i].reduce((m, p) => m | 1 << g[p], 0), L = []; for (let d = 1; d < 10; d++) if (!(u >> d & 1)) L.push(d); if (!bl || L.length < bl.length) { bi = i; bl = L; if (L.length < 2) break; } } if (bi < 0) return true; for (const d of bl) { g[bi] = d; if (va()) return true; } g[bi] = 0; return false; }; return va() ? g.join("") : null;
  };
  const tablero = (nv, az) => {
    const L = SUD.base[nv - 1], s = L[az(L.length)].replace(/[a-z]/g, c => "0".repeat(c.charCodeAt(0) - 96)), D = mez([1, 2, 3, 4, 5, 6, 7, 8, 9], az), orden = () => mez([0, 1, 2], az).flatMap(k => mez([0, 1, 2], az).map(q => k * 3 + q)), F = orden(), C = orden(), gira = az(2);
    const b = Array.from({ length: 81 }, (_, i) => { const f = F[i / 9 | 0], c = C[i % 9], d = +s[gira ? c * 9 + f : f * 9 + c]; return d ? D[d - 1] : 0; }).join(""); return { b, s: resuelve(b) };
  };
  const HIELO = 10000, TOPES = [0, 15, 25, 40]; // cada error en la carrera congela 10 segundos. Minutos que dura como máximo cada nivel
  const sudoku = { ...base, min: 2, max: 12, cfg: { m: "sala", nv: 1, er: 3 }, ops: { nv: [1, 2, 3] },
    crear(ids, cfg, az, da) { const t = da || tablero(cfg.nv || 1, az), g = { m: cfg.m === "solo" ? "solo" : "sala", nv: t.nv || cfg.nv || 1, er: t.dia || cfg.er == null ? 3 : cfg.er, dia: t.dia || 0, orden: [...ids], b: t.b, s: t.s, j: Object.fromEntries(ids.map(i => [i, { a: t.b, e: 0, p: 0, ok: false, ya: false, h: 0, ms: 0 }])), turno: null, fin: null, ms: 0, k: 0, pri: null }; g.lim = TOPES[g.nv] * 60000; ev(g, "abre", null); return g; },
    deDia(n) { const d = ((n + 3) % 7 + 7) % 7, nv = [1, 3, 5].includes(d) ? 2 : 1; return { ...tablero(nv, suerte(n * 7919 + 13)), nv, dia: 1 }; }, // martes, jueves y sábado son un poco más difíciles
    acabo: (g, i) => { const j = g.j[i]; return !j || j.ok || j.ya; }, van: (g, i) => { let n = 0; for (let k = 0; k < 81; k++) if (g.b[k] === "0" && g.j[i].a[k] === g.s[k]) n++; return n; },
    quien: g => g.fin ? [] : g.m === "solo" ? [] : [], vivos: g => g.orden, clave: g => `${g.m}${g.k}`, auto: g => g.fin || g.m === "solo" ? 0 : g.lim, largo: () => true,
    cierra(g) { const L = [...g.orden].sort((a, b) => g.j[b].ok - g.j[a].ok || (g.j[a].ok ? g.j[a].ms - g.j[b].ms : this.van(g, b) - this.van(g, a))); g.fin = { g: L.length && (g.j[L[0]].ok || this.van(g, L[0])) ? L.filter(i => g.j[i].ok ? i === L[0] : !g.j[L[0]].ok && this.van(g, i) === this.van(g, L[0])) : [] }; },
    tic(g) { this.cierra(g); },
    mover(g, id, x, az, tr = 0) {
      if (g.fin) return "tarde"; const j = g.j[id]; if (!j) return "miras"; if (this.acabo(g, id)) return "yalisto"; const i = x.i, T = g.ms + tr;
      if (x.a === "listo") { j.ya = true; ev(g, "rinde", id); if (g.m === "solo" || g.orden.every(q => this.acabo(g, q))) this.cierra(g); return; }
      if (!Number.isInteger(i) || i < 0 || i > 80 || g.b[i] !== "0") return "fija"; if (j.a[i] === g.s[i]) return "yaesta";
      if (x.a === "quita") { if (j.a[i] === "0") return "mal"; j.a = j.a.slice(0, i) + "0" + j.a.slice(i + 1); return void ev(g, "quita", id, { i }); }
      if (x.a === "pista") { if (g.m !== "solo" || g.dia) return "sinpista"; if (j.p >= 3) return "sinpistas"; j.p++; j.a = j.a.slice(0, i) + g.s[i] + j.a.slice(i + 1); ev(g, "pista", id, { i, d: +g.s[i] }); return this.lleno(g, id, T); }
      if (x.a !== "pon" || !Number.isInteger(x.d) || x.d < 1 || x.d > 9) return "mal"; if (g.m === "sala" && T < j.h) return "helado"; if (j.a[i] === String(x.d)) return "repetido";
      const ok = g.s[i] === String(x.d); j.a = j.a.slice(0, i) + x.d + j.a.slice(i + 1); if (ok) { ev(g, "pon", id, { i, d: x.d }); return this.lleno(g, id, T); }
      j.e++; if (g.m === "sala") j.h = T + HIELO; ev(g, "error", id, { i, d: x.d, e: j.e }); if (g.m === "solo" && g.er && j.e >= g.er) { j.ya = true; this.cierra(g); }
    },
    lleno(g, id, T) { const j = g.j[id]; if (j.a !== g.s) return; j.ok = true; j.ms = T; ev(g, "llega", id, g.ev.i == null ? {} : { i: g.ev.i, d: g.ev.d }); if (g.m === "solo" || g.orden.every(q => this.acabo(g, q))) return this.cierra(g); if (!g.pri) { g.pri = id; const pas = T - g.ms; g.ms = T; g.k++; g.lim = Math.max(1000, Math.min(g.lim - pas, 180000)); g.ev.pri = 1; } }, // cuando llega el primero, a los demás les quedan 3 minutos
    solo() {}, salir(g, id) { g.orden = g.orden.filter(i => i !== id); delete g.j[id]; ev(g, "sale", id); if (g.orden.length && g.orden.every(i => this.acabo(g, i))) this.cierra(g); },
    ver(g, id) { // el número que puso otro no se ve; la solución, solo al final
      const e = g.ev, y = g.j[id]; return { m: g.m, dia: g.dia, nv: g.nv, er: g.er, ms: g.ms, b: g.b, orden: g.orden, turno: null, fin: g.fin, k: g.k, lim: g.lim, pri: g.pri, ev: e.id != null && e.id !== id && !g.fin ? { ...e, i: undefined, d: undefined } : e, yo: y ? { ...y, mal: [...y.a].flatMap((d, i) => d !== "0" && d !== g.s[i] ? [i] : []), h: Math.max(0, y.h) } : null, s: g.fin ? g.s : null, r: Object.fromEntries(g.orden.map(i => [i, { q: this.van(g, i), e: g.j[i].e, ok: g.j[i].ok, fn: this.acabo(g, i), ms: g.j[i].ms }])), tot: [...g.b].filter(d => d === "0").length };
    }
  };
  /* ================= Sopa de letras ================= */
  // Una lista de palabras escondidas entre letras, siempre en línea recta. El fácil va hacia la derecha y hacia abajo; el medio suma las diagonales; el difícil, también al revés.
  // Cada palabra está una sola vez, y ninguna sopa forma groserías en ninguna dirección. Con la misma semilla sale la misma sopa en todos los celulares
  const VA = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]], NIVS = [null, { n: 9, p: 8, d: 2 }, { n: 10, p: 10, d: 4 }, { n: 12, p: 12, d: 8 }], RATO = [0, 5, 8, 10], mayus = w => llana(w).toUpperCase(), alrev = w => [...w].reverse().join("");
  const FEAS = decodeURIComponent(atob("UFVUQSUyMFBVVE8lMjBNSUVSREElMjBDVUxPJTIwQ0FDQSUyMFBFRE8lMjBQRU5FJTIwVEVUQSUyMENPJUMzJTkxTyUyMFZFUkdBJTIwUElOR0ElMjBQT1RPJTIwQ0hVQ0hBJTIwQ09KVUQlMjBDQUNIRVIlMjBNQVJJQ0ElMjBNQVJJQ09OJTIwWk9SUkElMjBQRVJSQSUyMFNFWE8lMjBOQVpJJTIwQ0FCUk8lMjBDSE9MTyUyMFBPTExBJTIwUEFKRVJPJTIwSFVFVk9OJTIwSURJT1RBJTIwVEFSQURPJTIwTUFUQVIlMjBNVUVSRSUyMFZJT0xBJTIwUFVURSUyMEpPREUlMjBKT0RBJTIwT1JUTyUyMFRJUkFSJTIwRk9MTEE=")).split(" "); // las que no pueden salir por casualidad
  const lineas = (b, n) => { const L = []; for (let i = 0; i < n * n; i++) for (const [f, c] of VA) { const y = i / n | 0, x = i % n, py = y - f, px = x - c; if (py >= 0 && py < n && px >= 0 && px < n) continue; let s = "", q = [], a = y, z = x; while (a >= 0 && a < n && z >= 0 && z < n) { s += b[a * n + z]; q.push(a * n + z); a += f; z += c; } if (s.length > 1) L.push([s, q]); } return L; }; // toda línea recta, en los dos sentidos
  const veces = (L, w) => { let k = 0; for (const [s] of L) for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) k++; return k; };
  const sopa = (nv, az, t) => {
    const { n, p, d } = NIVS[nv], LET = "EEEEAAAAOOOISSRRNNLLDDTTCCUUMMPPBGVYQHFZJÑX", X = SOP.T[t][1].split(" ").map(x => [x, mayus(x)]).filter(([, w]) => w.length > 2 && w.length <= n && w !== alrev(w));
    for (let vez = 0; vez < 400; vez++) {
      const E = []; for (const q of mez(X, az)) { if (E.length < p && !E.some(([, w]) => w.includes(q[1]) || q[1].includes(w) || w.includes(alrev(q[1])) || q[1].includes(alrev(w)))) E.push(q); } if (E.length < p) continue;
      const g = Array(n * n).fill(""), W = [], giro = az(d); let bien = true; E.sort((a, b) => b[1].length - a[1].length);
      E.forEach(([x, w], k) => { // se reparten entre las direcciones, y a veces se cruzan
        if (!bien) return; let sitio = null; for (let i = 0; i < 260 && !(sitio && (sitio.c || i > 40)); i++) { const [f, c] = VA[(giro + k + (i > 120 ? az(d) : 0)) % d], l = w.length - 1, y = f < 0 ? l + az(n - l) : az(f ? n - l : n), z = c < 0 ? l + az(n - l) : az(c ? n - l : n), q = [...w].map((_, j) => (y + f * j) * n + z + c * j); let cr = 0; if (q.every((u, j) => !g[u] || g[u] === w[j] && ++cr) && cr < w.length - 1 && (!sitio || cr)) sitio = { q, c: cr }; }
        if (!sitio) return bien = false; sitio.q.forEach((u, j) => g[u] = w[j]); W.push({ x, w, a: sitio.q[0], z: sitio.q.at(-1) }); }); if (!bien) continue;
      const suyas = W.map(q => q.w).join(""), libre = g.map(c => !c), pon = i => g[i] = nv > 1 && az(5) < 2 ? suyas[az(suyas.length)] : LET[az(LET.length)]; libre.forEach((l, i) => l && pon(i));
      for (let v = 0; v < 40; v++) { const L = lineas(g, n), malas = new Set(); if (L.some(([s, q]) => FEAS.some(m => { const i = s.indexOf(m); return i >= 0 && q.slice(i, i + m.length).every(u => !libre[u]); }))) break; for (const [s, q] of L) for (const m of [...FEAS, ...W.map(o => o.w)]) for (let i = s.indexOf(m); i >= 0; i = s.indexOf(m, i + 1)) { const U = q.slice(i, i + m.length).filter(u => libre[u]); if (U.length) malas.add(U[az(U.length)]); }
        if (!malas.size) { if (W.every(o => veces(L, o.w) === 1)) return { t, n, b: g.join(""), w: mez(W, az) }; break; } [...malas].sort((a, b) => a - b).forEach(pon); }
    }
    throw new Error("sopa " + t);
  };
  const sopaL = { ...base, min: 2, max: 12, cfg: { m: "sala", nv: 1, te: "" }, ops: { nv: [1, 2, 3], te: ["", ...Object.keys(SOP.T)] },
    crear(ids, cfg, az, da) { const nv = da ? da.nv : cfg.nv || 1, t = da || sopa(nv, az, SOP.T[cfg.te] ? cfg.te : uno(SOP.base, az)), g = { m: cfg.m === "solo" ? "solo" : "sala", nv, dia: t.dia || 0, orden: [...ids], t: t.t, n: t.n, b: t.b, w: t.w, h: t.w.map(() => null), j: Object.fromEntries(ids.map(i => [i, { p: 0, pi: null, ya: false }])), turno: null, fin: null }; g.lim = RATO[nv] * 60000; ev(g, "abre", null); return g; },
    deDia(n) { const f = new Date(n * 864e5), d = f.getUTCDay(), nv = d === 1 ? 1 : d && d < 6 ? 2 : 3, k = SOP.base.length, t = SOP.F[`${f.getUTCMonth() + 1}-${f.getUTCDate()}`] || SOP.base[(n * 19 + 7) % k]; return { ...sopa(nv, suerte(n * 6007 + 29), t), nv, dia: 1 }; }, // los lunes es fácil y el fin de semana, difícil. En algunas fechas el tema es el de la fiesta; los demás no se repiten hasta que pasan todos
    lleva: (g, i) => g.h.filter(q => q === i).length, faltan: g => g.h.filter(q => q == null).length, quien: () => [], clave: g => g.m, auto: g => g.fin || g.m === "solo" ? 0 : g.lim, largo: () => true,
    cierra(g) { const m = Math.max(0, ...g.orden.map(i => this.lleva(g, i))); g.fin = { g: g.m === "solo" ? this.faltan(g) ? [] : [...g.orden] : m ? g.orden.filter(i => this.lleva(g, i) === m) : [] }; },
    tic(g) { this.cierra(g); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; const j = g.j[id]; if (!j) return "miras"; if (j.ya) return "yalisto";
      if (x.a === "listo") { j.ya = true; ev(g, "rinde", id); if (g.orden.every(i => g.j[i].ya)) this.cierra(g); return; }
      if (x.a === "pista") { if (g.m !== "solo" || g.dia) return "sinpista"; if (j.pi != null && g.h[j.pi] == null) return "yamarque"; if (j.p >= 3) return "sinpistas"; j.pi = uno(g.h.flatMap((q, i) => q == null ? [i] : []), az); j.p++; return void ev(g, "pista", id, { i: j.pi, a: g.w[j.pi].a }); }
      if (x.a !== "halla") return "mal"; const i = g.w.findIndex(q => q.a === x.i && q.z === x.f || q.a === x.f && q.z === x.i); if (i < 0) return "noesta"; if (g.h[i] != null) return "yahallada";
      g.h[i] = id; ev(g, "halla", id, { i, a: g.w[i].a, z: g.w[i].z }); if (!this.faltan(g)) { if (g.m === "solo") j.ok = true; this.cierra(g); }
    },
    solo() {}, salir(g, id) { g.orden = quita(g.orden, id); delete g.j[id]; ev(g, "sale", id); if (g.orden.length && g.orden.every(i => g.j[i].ya)) this.cierra(g); },
    ver(g, id) { // dónde está cada palabra no se sabe hasta que alguien la encuentra
      const y = g.j[id]; return { m: g.m, dia: g.dia, nv: g.nv, t: SOP.T[g.t][0], n: g.n, b: g.b, orden: g.orden, turno: null, fin: g.fin, ev: g.ev, w: g.w.map((q, i) => ({ x: q.x, q: g.h[i], ...(g.h[i] != null || g.fin ? { a: q.a, z: q.z } : {}) })), yo: y ? { p: y.p, ya: y.ya, pi: y.pi != null && g.h[y.pi] == null ? g.w[y.pi].a : null } : null, r: Object.fromEntries(g.orden.map(i => [i, { q: this.lleva(g, i), fn: g.j[i].ya }])), tot: g.w.length, lim: g.lim };
    }
  };
  return { locos, pesca, casino, dados, cuatro, damas, ajedrez, reversi, backgammon, naval, ludo, bj, pinta, misterio, escalera, seis, popular, tele, sudoku, sopa: sopaL, U: { varias, subida, sopa, lineas, mayus, FEAS, SOP, suerte, VEC, tablero, DI, HOJA, dicho, llana, limpia, iguales, veci, camino, difs, cam, marca, R, S, val, palo, num, BAR, celdas, cabe, SEG, abs, PTA, PAS, DIR, MAPA, ANC, VES, INI, esPas, TODAS, aj, dam, rv, bgm, cas, llano, suma, base, dos, mez, uno, quita, sig, ev } };
})();
if (typeof module !== "undefined") { module.exports = MO; require("./motores2"); } // en el celular, motores2.js se carga justo después

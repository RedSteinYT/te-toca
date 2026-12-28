"use strict";
// Poker en solitario: contra la app y con fichas de mentira. Vive en S.gm, como los demás juegos de mesa: nunca toca S.pk, ni el historial, ni las cuentas.
// Las reglas son las de poker-motor.js y baraja.js. Aquí está la partida (ciegas, quién sale, cuándo termina) y cómo juegan los rivales, que solo ven sus dos cartas y las de la mesa.
// 1 ficha = 0.01 del motor: así todo lo que se reparte queda en fichas enteras
const PKS = (PK, BJ) => {
  const RG = "2 3 4 5 6 7 8 9 10 J Q K A".split(" "), num = c => RG.indexOf(c.slice(0, -1)) * 4 + "shdc".indexOf(c.at(-1)), CIE = [.1, .2, .5, 1, 2, 5, 10], CADA = 6, POZO = 10, r2 = PK.r2;
  const ev = (g, k, id, x) => g.ev = { n: (g.ev ? g.ev.n : 0) + 1, k, id, ...x };

  /* ---------- cuánto vale una mano de 7, en un solo número (la misma escala de baraja.js, para comparar miles por segundo) ---------- */
  const CN = new Uint8Array(13), PA = new Uint8Array(4), MK = new Uint16Array(4);
  const esc = m => { for (let h = 12; h > 3; h--) if ((m >> h - 4 & 31) === 31) return h; return (m & 0x100f) === 0x100f ? 3 : -1; }, alto = (m, n) => { let v = 0; for (let h = 12; h >= 0 && n; h--) if (m >> h & 1) { v = v * 13 + h; n--; } return v; };
  const vale = c => {
    CN.fill(0); PA.fill(0); MK.fill(0); let m = 0; for (let i = 0; i < 7; i++) { const r = c[i] >> 2, s = c[i] & 3; CN[r]++; PA[s]++; MK[s] |= 1 << r; m |= 1 << r; }
    const T = 371293; let col = -1; for (let s = 0; s < 4; s++) if (PA[s] > 4) col = s; if (col >= 0) { const e = esc(MK[col]); if (e >= 0) return 8 * T + e; }
    let p4 = -1, p3 = -1, q3 = -1, a = -1, b = -1; for (let h = 12; h >= 0; h--) { const n = CN[h]; if (n === 4) p4 = h; else if (n === 3) p3 < 0 ? p3 = h : q3 < 0 && (q3 = h); else if (n === 2) a < 0 ? a = h : b < 0 && (b = h); }
    if (p4 >= 0) return 7 * T + p4 * 13 + alto(m & ~(1 << p4), 1); if (p3 >= 0 && (q3 >= 0 || a >= 0)) return 6 * T + p3 * 13 + Math.max(q3, a); if (col >= 0) return 5 * T + alto(MK[col], 5); const e = esc(m); if (e >= 0) return 4 * T + e;
    if (p3 >= 0) return 3 * T + p3 * 169 + alto(m & ~(1 << p3), 2); if (b >= 0) return 2 * T + a * 169 + b * 13 + alto(m & ~(1 << a | 1 << b), 1); if (a >= 0) return T + a * 2197 + alto(m & ~(1 << a), 3); return alto(m, 5);
  };
  // Qué tan buena es una mano de entrada, de 0 a 1 (fórmula de Chen): sirve para imaginar qué lleva quien subió
  const entrada = (x, y) => { const a = Math.max(x >> 2, y >> 2), b = Math.min(x >> 2, y >> 2), v = r => r === 12 ? 10 : r > 8 ? r - 3 : (r + 2) / 2; let p = v(a); if (a === b) p = Math.max(5, p * 2); else { const d = a - b - 1; p -= [0, 1, 2, 4, 5][Math.min(4, d)]; if (d < 2 && a < 10) p++; if ((x & 3) === (y & 3)) p += 2; } return Math.max(0, Math.min(1, (p + 1) / 21)); };
  // Probabilidad de ganar: se juegan muchas manos imaginarias con las cartas que no se ven. fuertes: rivales que subieron, a quienes se les supone mejor mano
  const prob = (mano, mesa, n, veces, az, fuertes = 0) => {
    const f = [...mano, ...mesa].map(num), D = []; for (let i = 0; i < 52; i++) if (!f.includes(i)) D.push(i); const C = new Array(7), O = new Array(7); let w = 0; const saca = k => { const j = k + az(D.length - k), t = D[k]; D[k] = D[j]; D[j] = t; return D[k]; };
    for (let q = 0; q < veces; q++) { let k = 0; const R = []; for (let i = 0; i < n; i++) { let a = saca(k), b = saca(k + 1); if (i < fuertes) for (let z = 0; z < 4 && entrada(a, b) < .36; z++) { a = saca(k); b = saca(k + 1); } R.push(a, b); k += 2; }
      for (let i = 0; i < 5; i++) C[i + 2] = O[i + 2] = i < mesa.length ? f[2 + i] : saca(k++); C[0] = f[0]; C[1] = f[1]; const yo = vale(C); let ig = 1, ok = 1; for (let i = 0; i < n && ok; i++) { O[0] = R[i * 2]; O[1] = R[i * 2 + 1]; const v = vale(O); if (v > yo) ok = 0; else if (v === yo) ig++; } if (ok) w += 1 / ig; }
    return w / veces;
  };

  /* ---------- la forma de jugar de cada rival ---------- a: cuánto ataca, f: cuánto finge, s: cuánto paga de más */
  const EST = { u0: { a: .38, f: .07, s: -.02 }, u1: { a: .68, f: .13, s: .02 }, u2: { a: .5, f: .24, s: 0 }, u3: { a: .28, f: .03, s: .07 }, u4: { a: .55, f: .1, s: -.01 } };
  const cartas = g => g.t.round.cards.board.slice(0, [0, 3, 4, 5][g.t.round.street]);
  const piensa = (g, id, az, niv = 2) => {
    const t = g.t, R = t.round, o = PK.options(t), f = t.info[id], n = PK.inHand(t).length - 1, azar = () => az(1e6) / 1e6, e = EST[id] || EST.u4, pot = PK.pot(t), need = Math.min(Math.max(0, o.need), f.stack), cubre = o.call || o.check, justo = 1 / (n + 1), r = azar();
    let p = prob(R.cards.hole[id], cartas(g), n, [0, 90, 220, 420][niv], az, niv === 3 ? Math.min(n, g.sub) : 0) + (azar() - .5) * [0, .26, .11, .03][niv]; const pide = need / (pot + need || 1), aprieta = need ? Math.min(1, need / Math.max(t.bb, pot - need)) : 0; if (niv > 1) p -= aprieta * .045 * (1 + g.sub * .5);
    const paso = t.sb >= 1 ? 1 : t.sb >= .5 ? .5 : .1, red = v => r2(Math.round(v / paso) * paso), a = Math.min(.92, e.a + [0, -.12, 0, .12][niv]);
    const sube = k => { const base = R.street ? R.high + (pot + need) * k : R.high <= t.bb ? t.bb * (2 + k) : R.high * (2 + k); let v = Math.max(o.min, red(base)); if (v >= o.max * .72) { if (p > .55 || v >= o.max && p > .45) return { a: "allin" }; v = Math.max(o.min, red(o.max * .4)); } return v >= o.max ? { a: "allin" } : { a: "raise", n: v }; };
    if (!need) return o.raise && ((p > Math.max(justo * 1.45, .4) || p > .68) && r < a + .15 || r < e.f * (n < 3 ? 1 : .3) * (R.street ? 1 : .2)) ? sube(.35 + azar() * .45 + (p > .8 ? .25 : 0)) : { a: "call" };
    const v = p + e.s, si = cubre ? { a: "call" } : { a: "allin" }, caro = need > f.stack * .45 ? .05 : 0;
    if (o.raise && g.sub < 3 && v > Math.max(pide + .2, justo * 1.75, .48) && r < a) return sube(.5 + azar() * .5);
    if (o.raise && g.sub < 5 && v > .84) return sube(.8 + azar() * .6);
    if (v > pide + [0, -.07, .015, .02][niv] + caro) return si; if (!R.street && need <= t.bb && v > justo * [0, .55, .78, .85][niv]) return si; if (niv === 1 && need < f.stack * .2 && r < .3) return si;
    return o.raise && g.sub < 2 && n < 3 && R.street && r < e.f * .3 ? sube(.6) : { a: "fold" };
  };

  const quedan = g => g.t.seating.filter(i => !g.sale[i]);
  const M = {
    min: 1, max: 6, abierto: true, cfg: { fin: 1, pro: 0 }, ops: { fin: [1, 0], pro: [0, 1] }, prob, vale, num, piensa, CIE, CADA, POZO,
    crear(ids, cfg, az) { const g = { orden: [...ids], t: PK.create({ seating: ids, names: cfg.nom || Object.fromEntries(ids.map(i => [i, i])), casa: null, sb: CIE[0], pozo: POZO, rounds: 0 }), hasta: cfg.fin !== 0, sale: {}, fase: "mano", turno: null, sub: 0, fin: null }; g.t.virtual = true; this.reparte(g, az); return g; },
    vivos: quedan, quien: g => !g.fin && g.fase === "mano" && g.turno != null ? [g.turno] : [], clave: g => String(g.ev.n),
    auto: g => g.fin || g.fase !== "mano" || g.turno != null ? 0 : PK.inHand(g.t).length < 2 ? 1100 : g.t.round.street === 3 ? 1500 : PK.closed(g.t) ? 1900 : 1200,
    reparte(g, az) { const t = g.t, sb = g.hasta ? CIE[Math.min(CIE.length - 1, t.n / CADA | 0)] : CIE[0], sube = sb > t.sb; t.sb = sb; t.bb = r2(sb * 2); delete t.res; PK.deal(t, () => az(1e9) / 1e9); const R = t.round, i = R.order.indexOf(R.cc); R.cards = BJ.deal([...R.order.slice(i), ...R.order.slice(0, i)], az); g.fase = "mano"; g.sub = 0; g.turno = R.turn; ev(g, "reparte", R.dealer, sube ? { sube: 1 } : {}); },
    mover(g, id, x, az) {
      if (g.fin) return "tarde"; const t = g.t, R = t.round;
      if (x.a === "seguir") { if (g.fase !== "res") return "mal"; const L = quedan(g); if (g.hasta && (g.sale.uyo || L.length < 2)) { g.fin = { g: g.sale.uyo ? [] : L }; return; } if (!g.hasta) for (const i of t.seating) if (!t.info[i].stack) PK.join(t, i, "", POZO); this.reparte(g, az); return; }
      if (x.a === "saltar") { if (g.fase !== "mano" || !R.p[id] || !R.p[id].fold && !R.p[id].allin) return "mal"; for (let k = 0; k < 400 && g.fase === "mano"; k++) g.turno == null ? this.tic(g, az) : this.solo(g, g.turno, az, x.niv || 2); return; }
      if (g.fase !== "mano") return "tarde"; if (g.turno !== id) return "noturno"; const o = PK.options(t), antes = R.high, puso = R.p[id].bet;
      if (x.a === "call") { if (!o.check && !o.call) return "mal"; PK.act(t, "call"); } else if (x.a === "raise") { const v = r2(Number(x.n)); if (!o.raise || !(v >= o.min || v === o.max) || v > o.max) return "monto"; PK.act(t, "raise", v); } else if (x.a === "allin" || x.a === "fold") PK.act(t, x.a); else return "mal";
      const p = R.p[id], m = r2(p.bet - puso); if (R.high > antes) g.sub++; g.turno = R.turn; ev(g, x.a === "fold" ? "tira" : p.allin && m ? "todo" : R.high > antes ? "sube" : m ? "paga" : "pasa", id, { m, a: p.bet });
    },
    tic(g) { const t = g.t; if (g.fase !== "mano" || g.turno != null) return; if (PK.inHand(t).length < 2 || t.round.street === 3) return this.muestra(g); PK.street(t); g.sub = 0; g.turno = t.round.turn; ev(g, "calle", null, { s: t.round.street }); },
    muestra(g) { // como en la mesa de verdad: la app compara bote por bote y enseña la mejor mano de cada uno
      const t = g.t, R = t.round, live = PK.inHand(t), C = R.cards, B = {}, picks = []; let q; R.order.forEach(i => B[i] = BJ.best([...C.hole[i], ...C.board])); while ((q = PK.resolve(t, picks).ask)) picks.push(BJ.winners(q.elig, C.hole, C.board));
      const W = BJ.winners(live, C.hole, C.board), top = B[W[0]], rest = live.filter(i => !W.includes(i)).map(i => B[i].v).sort(BJ.cmp).at(-1), show = { early: live.length < 2, board: C.board, up: [0, 3, 4, 5][R.street], name: BJ.name(top.v), five: top.cards, tie: rest ? BJ.tiebreak(top.v, rest) : "", hands: {} };
      R.order.forEach(i => { const b = B[i], d = BJ.cmp(b.v, top.v); show.hands[i] = { hole: C.hole[i], five: b.cards, core: BJ.core(b), name: BJ.name(b.v), could: live.includes(i) || d < 0 ? "" : d ? "ganado" : "empatado" }; }); show.rank = [...R.order].sort((a, b) => W.includes(b) - W.includes(a) || live.includes(b) - live.includes(a) || BJ.cmp(B[b].v, B[a].v));
      // sale: en qué ronda salió y cuántos siguen (q); su puesto es el que viene
      PK.settle(t, picks); t.res.show = show; g.fase = "res"; g.turno = null; if (g.hasta) { const L = t.seating.filter(i => !g.sale[i] && !t.info[i].stack), q = quedan(g).length - L.length; for (const i of L) { t.info[i].retired = true; g.sale[i] = { r: t.n, q }; } } ev(g, "res", null);
    },
    solo(g, id, az, niv) { if (g.fin || g.fase !== "mano" || g.turno !== id) return "tarde"; return this.mover(g, id, piensa(g, id, az, niv), az); },
    salir() {},
    ver(g, id) { const { round: R, ...t } = g.t, v = { orden: g.orden, t: { ...t, round: null }, mesa: [], mano: null, hasta: g.hasta, sale: g.sale, fase: g.fase, turno: g.turno, ev: g.ev, fin: g.fin }; if (R) { const { cards, ...q } = R; v.t.round = q; v.mesa = cartas(g); v.mano = cards.hole[id] || null; } return v; }
  };
  return M;
};
if (typeof module !== "undefined") module.exports = PKS; else MO.pks = PKS(PK, BJ);

// Motor del poker de Te Toca (nació de "La Mesa"). Sin pantalla: solo reglas y cuentas.
const PK = (() => {
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const STREETS = ["Antes del flop", "Flop", "Turn", "River"];
  const active = g => g.seating.filter(id => !g.info[id].retired);
  const next = (g, after, ok) => { const s = g.seating, i = s.indexOf(after); for (let k = 1; k <= s.length; k++) { const c = s[(i + k) % s.length]; if (ok(c)) return c; } return null; };
  const inHand = g => g.round.order.filter(id => !g.round.p[id].fold);
  const canAct = g => inHand(g).filter(id => !g.round.p[id].allin);
  const pot = g => r2(g.round.order.reduce((a, id) => a + g.round.p[id].total, 0));

  function create({ seating, names, casa, sb, pozo, rounds }) {
    const info = {}; seating.forEach(id => info[id] = { name: names[id], stack: pozo, retired: false, gain: 0, loss: 0, played: 0, won: 0, added: 0 });
    return { seating: [...seating], info, casa, sb, bb: r2(sb * 2), pozo, rounds: rounds || null, n: 0, last: null, round: null, at: new Date().toISOString() };
  }
  function put(g, id, amt) {
    const f = g.info[id], p = g.round.p[id], a = r2(Math.min(amt, f.stack));
    f.stack = r2(f.stack - a); p.bet = r2(p.bet + a); p.total = r2(p.total + a); if (f.stack <= 0) p.allin = true; return a;
  }
  function deal(g, rnd = Math.random) {
    const ids = active(g), ok = id => ids.includes(id);
    const dealer = g.last == null ? ids[Math.floor(rnd() * ids.length)] : next(g, g.last, ok);
    const cc = ids.length === 2 ? dealer : next(g, dealer, ok), cg = next(g, cc, ok), p = {}; // entre dos, quien reparte pone la ciega chica
    ids.forEach(id => p[id] = { fold: false, allin: false, bet: 0, total: 0, acted: false });
    g.n++; g.last = dealer; g.round = { n: g.n, dealer, cc, cg, street: 0, high: g.bb, turn: cg, order: ids, p };
    put(g, cc, g.sb); put(g, cg, g.bb); turn(g, cg);
  }
  // ¿ya no falta nadie por hablar en esta calle?
  function done(g) {
    if (inHand(g).length < 2) return true; const c = canAct(g);
    if (!c.length) return true; const R = g.round;
    if (c.length === 1) return R.p[c[0]].bet >= R.high;
    return c.every(id => R.p[id].acted && R.p[id].bet === R.high);
  }
  const closed = g => canAct(g).length < 2 && done(g); // nadie más puede apostar en la ronda
  function turn(g, after) { const c = canAct(g); g.round.turn = done(g) ? null : next(g, after, id => c.includes(id) && !(g.round.p[id].acted && g.round.p[id].bet === g.round.high)); }
  function options(g) {
    const id = g.round.turn, f = g.info[id], p = g.round.p[id], need = r2(g.round.high - p.bet), max = r2(f.stack + p.bet), min = r2(g.round.high + g.sb);
    return { id, need, check: need <= 0, call: need > 0 && f.stack >= need, raise: max > min, min, max };
  }
  function act(g, kind, to) {
    const R = g.round, id = R.turn, p = R.p[id], before = R.high; if (id == null) return;
    if (kind === "fold") p.fold = true;
    else if (kind === "call") put(g, id, Math.max(0, r2(R.high - p.bet)));
    else if (kind === "raise") put(g, id, r2(to - p.bet));
    else if (kind === "allin") put(g, id, g.info[id].stack);
    if (p.bet > before) { R.high = p.bet; R.order.forEach(o => { if (o !== id) R.p[o].acted = false; }); }
    p.acted = true; turn(g, id);
  }
  function street(g) { const R = g.round; R.street++; R.high = 0; R.order.forEach(id => { R.p[id].bet = 0; R.p[id].acted = false; }); turn(g, R.dealer); }

  // Botes: uno por cada nivel de all-in. elig = quiénes pueden ganarlo
  function pots(g) {
    const P = g.round.p, live = inHand(g), lv = [...new Set(live.map(id => P[id].total))].sort((a, b) => a - b), out = []; let prev = 0;
    for (const l of lv) {
      const amt = r2(g.round.order.reduce((a, id) => a + Math.min(P[id].total, l) - Math.min(P[id].total, prev), 0)), elig = live.filter(id => P[id].total >= l);
      const q = out[out.length - 1]; if (q && q.elig.length === elig.length) q.amt = r2(q.amt + amt); else if (amt > 0) out.push({ amt, elig }); prev = l;
    }
    const rest = r2(pot(g) - out.reduce((a, q) => a + q.amt, 0)); if (rest > 0) out[out.length - 1].amt = r2(out[out.length - 1].amt + rest);
    return out;
  }
  // picks = ganadores elegidos, bote por bote. Devuelve { ask } si falta preguntar, o { wins }
  function resolve(g, picks) {
    const Q = pots(g), wins = {}; let k = 0, W = null; const each = [];
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i]; let w = q.elig.length === 1 ? q.elig : W && W.some(id => q.elig.includes(id)) ? W.filter(id => q.elig.includes(id)) : null;
      if (!w) { if (!picks[k]) return { ask: { i, of: Q.length, ...q } }; w = picks[k++].filter(id => q.elig.includes(id)); }
      if (!W || q.elig.length > 1) W = w;
      // si todo se apostó de 10 en 10 céntimos, el bote se parte igual, para poder pagarlo con monedas
      const C = v => Math.round(v * 100), u = C(q.amt) % 10 || g.round.order.some(id => C(g.round.p[id].total) % 10) ? 1 : 10, coins = C(q.amt) / u, b = Math.floor(coins / w.length); let extra = coins - b * w.length;
      const ord = []; let c = g.round.dealer; do { c = next(g, c, id => w.includes(id)); if (ord.includes(c)) break; ord.push(c); } while (ord.length < w.length);
      ord.forEach(id => { wins[id] = r2((wins[id] || 0) + (b + (extra-- > 0 ? 1 : 0)) * u / 100); }); each.push({ ...q, w });
    }
    return { wins, each };
  }
  function settle(g, picks) {
    const res = resolve(g, picks); if (res.ask) return res; const R = g.round, rows = [];
    const main = res.each[0].w;
    R.order.forEach(id => {
      const f = g.info[id], net = r2((res.wins[id] || 0) - R.p[id].total);
      f.stack = r2(f.stack + (res.wins[id] || 0)); if (net > 0) f.gain = r2(f.gain + net); else f.loss = r2(f.loss - net);
      f.played++; if (main.includes(id)) f.won++; rows.push({ id, net, stack: f.stack, fold: R.p[id].fold });
    });
    g.res = { n: R.n, winners: main, rows, pots: res.each, pot: r2(res.each.reduce((a, q) => a + (q.elig.length > 1 || res.each.length === 1 ? q.amt : 0), 0)) }; g.round = null; return g.res;
  }
  const nets = g => g.seating.map(id => ({ id, name: g.info[id].name, net: r2(g.info[id].gain - g.info[id].loss), played: g.info[id].played, won: g.info[id].won }));
  function pays(N, casa) {
    if (casa != null) return N.filter(x => x.id !== casa && x.net).map(x => x.net < 0 ? { from: x.id, to: casa, amt: -x.net } : { from: casa, to: x.id, amt: x.net }).sort((a, b) => (a.to === casa ? 0 : 1) - (b.to === casa ? 0 : 1));
    const d = N.filter(x => x.net < 0).map(x => ({ id: x.id, v: -x.net })), c = N.filter(x => x.net > 0).map(x => ({ id: x.id, v: x.net })), out = [];
    while (d.length && c.length) { d.sort((a, b) => b.v - a.v); c.sort((a, b) => b.v - a.v); const m = r2(Math.min(d[0].v, c[0].v)); out.push({ from: d[0].id, to: c[0].id, amt: m }); d[0].v = r2(d[0].v - m); c[0].v = r2(c[0].v - m); if (!d[0].v) d.shift(); if (!c[0].v) c.shift(); }
    return out;
  }
  const join = (g, id, name, amt) => { if (!g.info[id]) { g.seating.push(id); g.info[id] = { name, stack: 0, retired: false, gain: 0, loss: 0, played: 0, won: 0, added: 0 }; } const f = g.info[id]; f.retired = false; f.stack = r2(f.stack + amt); f.added = r2(f.added + amt); };
  return { r2, STREETS, active, inHand, canAct, pot, create, deal, done, closed, options, act, street, pots, resolve, settle, nets, pays, join };
})();
if (typeof module !== "undefined") module.exports = PK;

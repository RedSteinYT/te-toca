// Baraja de poker de Te Toca: 52 cartas, sin comodines. Reparte y compara manos.
const BJ = (() => {
  const R = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"], S = ["s", "h", "d", "c"];
  const MANY = ["doses", "treses", "cuatros", "cincos", "seises", "sietes", "ochos", "nueves", "dieces", "jotas", "reinas", "reyes", "ases"];
  const ONE = ["el dos", "el tres", "el cuatro", "el cinco", "el seis", "el siete", "el ocho", "el nueve", "el diez", "la jota", "la reina", "el rey", "el as"];
  const to = v => ONE[v].replace(/^el /, "al ").replace(/^la /, "a la ");
  const rank = c => R.indexOf(c.slice(0, -1)), suit = c => c.at(-1);
  const full = () => S.flatMap(s => R.map(r => r + s));

  // Número al azar parejo entre 0 y n-1, con el azar criptográfico del celular
  const pick = n => { const top = Math.floor(4294967296 / n) * n, b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= top); return b[0] % n; };
  const mix = (d, rnd = pick) => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; } return d; };

  // Como en la mesa: una carta a cada uno, dos vueltas, y se quema una antes del flop, del turn y del river
  function deal(ids, rnd) {
    const d = mix(full(), rnd), hole = {}; ids.forEach(id => hole[id] = []);
    for (let k = 0; k < 2; k++) ids.forEach(id => hole[id].push(d.pop()));
    const board = []; for (const n of [3, 1, 1]) { d.pop(); for (let k = 0; k < n; k++) board.push(d.pop()); }
    return { hole, board };
  }

  // Valor de 5 cartas: [tipo, desempates...]
  function five(c) {
    const v = c.map(rank).sort((a, b) => b - a), n = {}; v.forEach(x => n[x] = (n[x] || 0) + 1);
    const g = Object.keys(n).map(Number).sort((a, b) => n[b] - n[a] || b - a), k = g.map(x => n[x]).join("");
    const flush = c.every(x => suit(x) === suit(c[0])); let st = -1;
    if (g.length === 5) { if (v[0] - v[4] === 4) st = v[0]; else if (v.join() === "12,3,2,1,0") st = 3; }
    if (st >= 0 && flush) return [8, st]; if (k === "41") return [7, ...g]; if (k === "32") return [6, ...g]; if (flush) return [5, ...v];
    if (st >= 0) return [4, st]; if (k === "311") return [3, ...g]; if (k === "221") return [2, ...g]; if (k === "2111") return [1, ...g]; return [0, ...v];
  }
  const cmp = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
  // Mejor mano de 5 entre 5, 6 o 7 cartas
  function best(c) {
    let top = null; const n = c.length;
    for (let a = 0; a < n - 4; a++) for (let b = a + 1; b < n - 3; b++) for (let d = b + 1; d < n - 2; d++) for (let e = d + 1; e < n - 1; e++) for (let f = e + 1; f < n; f++) {
      const h = [c[a], c[b], c[d], c[e], c[f]], v = five(h); if (!top || cmp(v, top.v) > 0) top = { v, cards: h };
    }
    top.cards = order(top); return top;
  }
  // Ordenadas para mostrarse: primero lo que forma la mano
  function order({ v, cards }) {
    if (v[0] === 8 || v[0] === 4) { const p = c => v[1] === 3 && rank(c) === 12 ? -1 : rank(c); return [...cards].sort((a, b) => p(b) - p(a)); }
    const at = v.slice(1); return [...cards].sort((a, b) => at.indexOf(rank(a)) - at.indexOf(rank(b)));
  }
  function name(v) {
    const [t, a, b] = v;
    return t === 8 ? (a === 12 ? "Escalera real" : `Escalera de color ${to(a)}`) : t === 7 ? `Póker de ${MANY[a]}` : t === 6 ? `Full de ${MANY[a]} y ${MANY[b]}` : t === 5 ? `Color ${to(a)}` : t === 4 ? `Escalera ${to(a)}` : t === 3 ? `Trío de ${MANY[a]}` : t === 2 ? `Doble par de ${MANY[a]} y ${MANY[b]}` : t === 1 ? `Par de ${MANY[a]}` : `Carta alta, ${ONE[a]}`;
  }
  // Qué tiene alguien ahora mismo (con 2 cartas o con las de la mesa)
  const now = (h, board) => board.length ? name(best([...h, ...board]).v) : rank(h[0]) === rank(h[1]) ? `Par de ${MANY[rank(h[0])]}` : `Carta alta, ${ONE[Math.max(rank(h[0]), rank(h[1]))]}`;
  // Quiénes ganan entre estos jugadores (más de uno si empatan)
  function winners(ids, hole, board) { const h = ids.map(id => ({ id, v: best([...hole[id], ...board]).v })); const top = h.reduce((a, b) => cmp(b.v, a.v) > 0 ? b : a); return h.filter(x => cmp(x.v, top.v) === 0).map(x => x.id); }
  // Las cartas que forman la mano (sin las que solo acompañan)
  const core = ({ v, cards }) => cards.filter(c => v[0] >= 4 && v[0] !== 7 ? true : rank(c) === v[1] || v[0] === 2 && rank(c) === v[2]);
  // Si dos manos se llaman igual, qué carta decidió
  function tiebreak(w, l) { if (name(w) !== name(l)) return ""; const i = w.findIndex((x, k) => x !== l[k]); return i < 0 ? "" : ONE[w[i]]; }
  return { full, pick, mix, deal, five, cmp, best, name, now, winners, core, tiebreak, rank, suit };
})();
if (typeof module !== "undefined") module.exports = BJ;

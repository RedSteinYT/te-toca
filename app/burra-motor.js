// Motor de La Burra. Entre todos se arma una escalera, de un palo a la vez y del as al rey. En su turno cada quien baja todas las que pueda
// y, si no tiene la que sigue, roba al jugador anterior hasta fallar. Quien se queda sin cartas se salva; el último se queda con el as de espadas.
const BU = (() => {
  const R = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], S = ["h", "s", "d", "c"], AS = "As";
  const num = c => R.indexOf(c.slice(0, -1)), palo = c => c.slice(-1), ini = s => s === "s" ? 1 : 0; // la de espadas empieza en el 2
  const mezcla = (a, az) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = az(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vivos = g => g.orden.filter(i => g.man[i].length);
  const sigue = (g, id, d = 1) => { const n = g.orden.length; let k = g.orden.indexOf(id); for (let q = 0; q < n; q++) { k = (k + d + n) % n; if (g.orden[k] !== id && g.man[g.orden[k]].length) return g.orden[k]; } return null; };
  const entra = (g, c) => !!g.esc && palo(c) === g.esc.s && num(c) === g.esc.hi + 1; // siempre hacia arriba, y solo la que sigue
  // Empieza un palo al azar: quien tiene el as (o el 2 de espadas) lo baja y le toca jugar
  function abre(g, ev) { const s = g.faltan.shift(); if (!s) return; const c = R[ini(s)] + s, id = g.orden.find(i => g.man[i].includes(c)); g.man[id] = g.man[id].filter(x => x !== c); g.esc = { s, lo: ini(s), hi: ini(s) }; g.turno = id; ev.ab = { id, c }; }
  function crear(ids, cfg, az) {
    const g = { orden: [...ids], man: {}, esc: null, hechos: [], faltan: mezcla(S, az), sal: [], turno: null, burra: null, n: 1, ev: { n: 1, k: "abre" } }; ids.forEach(i => g.man[i] = []);
    const m = mezcla(S.flatMap(s => R.map(r => r + s)), az), k = az(ids.length); m.forEach((c, i) => g.man[ids[(i + k) % ids.length]].push(c)); abre(g, g.ev); return g;
  }
  const puede = (g, id) => g.man[id] ? g.man[id].filter(c => entra(g, c)) : [];
  const deQuien = (g, id) => sigue(g, id, -1); // se le roba a quien está antes en la mesa
  function revisa(g, ev) { for (const i of g.orden) if (!g.man[i].length && !g.sal.includes(i)) { g.sal.push(i); ev.sal = [...(ev.sal || []), i]; } const v = vivos(g); if (v.length < 2) { g.burra = v[0] || null; g.turno = null; if (g.burra) g.man[g.burra] = [AS]; g.esc = null; g.hechos = [...S]; g.faltan = []; } /* al último solo le quedaba bajar lo suyo */ return g.burra !== null; }
  function mete(g, id, c, ev) { g.man[id] = g.man[id].filter(x => x !== c); g.esc.hi = num(c); if (g.esc.hi === 12) { ev.comp = g.esc.s; g.hechos.push(g.esc.s); g.esc = null; abre(g, ev); } }
  // Sigue jugando mientras tenga cartas y no falle un robo
  const queda = (g, ev) => { if (revisa(g, ev)) return; if (!g.man[g.turno].length) g.turno = sigue(g, g.turno); };
  function poner(g, id, c) { if (g.turno !== id) return "noturno"; if (!g.man[id].includes(c) || !entra(g, c)) return "noentra"; const ev = g.ev = { n: ++g.n, k: "pone", id, c }; mete(g, id, c, ev); queda(g, ev); }
  function robar(g, id, az) {
    if (g.turno !== id) return "noturno"; if (puede(g, id).length) return "tienes"; const de = deQuien(g, id), c = g.man[de][az(g.man[de].length)], ev = g.ev = { n: ++g.n, k: "roba", id, de, c };
    g.man[de] = g.man[de].filter(x => x !== c); g.man[id].push(c); if (entra(g, c)) { ev.ok = true; mete(g, id, c, ev); return queda(g, ev); } if (!revisa(g, ev)) g.turno = sigue(g, id);
  }
  function salir(g, id, az) { // sus cartas se reparten entre los que siguen jugando
    if (!g.orden.includes(id)) return; const m = g.man[id], t = g.turno === id ? sigue(g, id) : g.turno; g.man[id] = []; g.orden = g.orden.filter(i => i !== id); delete g.man[id]; g.sal = g.sal.filter(i => i !== id); const v = vivos(g);
    if (m.length && v.length) { const k = az(v.length); mezcla(m, az).forEach((c, i) => g.man[v[(i + k) % v.length]].push(c)); g.ev = { n: ++g.n, k: "sale", id, m: m.length }; } g.turno = t;
  }
  const solo = (g, id, az) => { const p = puede(g, id); return p.length ? poner(g, id, p[0]) : robar(g, id, az); }; // lo que haría la app
  const orden = m => [...m].sort((a, b) => S.indexOf(palo(a)) - S.indexOf(palo(b)) || num(a) - num(b));
  function ver(g, id) { // lo que puede ver cada quien: nadie más se entera de qué carta se robó
    let ev = g.ev; if (ev && ev.k === "roba" && !ev.ok && g.burra === null && id !== ev.id && id !== ev.de) { const { c, ...q } = ev; ev = q; }
    return { turno: g.turno, orden: g.orden, mano: g.man[id] ? orden(g.man[id]) : null, cu: Object.fromEntries(g.orden.map(i => [i, g.man[i].length])), esc: g.esc, hechos: g.hechos, sal: g.sal, ev, puede: g.turno === id ? puede(g, id) : [], de: g.turno ? deQuien(g, g.turno) : null, burra: g.burra };
  }
  return { R, S, AS, num, palo, ini, crear, puede, poner, robar, salir, solo, ver, vivos, deQuien, orden };
})();
if (typeof module !== "undefined") module.exports = BU;

// Motor de La Burra. Entre todos se arma una escalera, de un palo a la vez. Quien se queda sin cartas se salva; el último se queda con el as de espadas.
const BU = (() => {
  const R = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], S = ["h", "s", "d", "c"], AS = "As";
  const num = c => R.indexOf(c.slice(0, -1)), palo = c => c.slice(-1), ini = s => s === "s" ? 1 : 0; // la de espadas empieza en el 2
  const mezcla = (a, az) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = az(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vivos = g => g.orden.filter(i => g.man[i].length);
  const sigue = (g, id, d = 1) => { const n = g.orden.length; let k = g.orden.indexOf(id); for (let q = 0; q < n; q++) { k = (k + d + n) % n; if (g.orden[k] !== id && g.man[g.orden[k]].length) return g.orden[k]; } return null; };
  const entra = (g, c) => { if (c === AS) return false; const e = g.esc, n = num(c), s = palo(c); if (!e) return g.cfg.lados ? true : false; return s === e.s && (n === e.hi + 1 || g.cfg.lados && n === e.lo - 1 && n >= ini(s)); };
  const abre = g => { if (!g.cfg.lados && !g.esc && g.faltan.length) { const s = g.faltan.shift(); g.esc = { s, lo: ini(s), hi: ini(s) - 1 }; } }; // en orden: el palo ya está decidido y empieza por la más baja
  function crear(ids, cfg, az) {
    const g = { orden: [...ids], man: {}, cfg: { lados: cfg.lados !== false, todas: !!cfg.todas }, esc: null, hechos: [], faltan: mezcla(S, az), sal: [], turno: null, burra: null, n: 0, ev: null }; ids.forEach(i => g.man[i] = []);
    const m = mezcla(S.flatMap(s => R.map(r => r + s)), az), k = az(ids.length); m.forEach((c, i) => g.man[ids[(i + k) % ids.length]].push(c)); g.turno = ids[az(ids.length)]; abre(g); return g;
  }
  const puede = (g, id) => g.man[id] ? g.man[id].filter(c => entra(g, c)) : [];
  const deQuien = (g, id) => sigue(g, id, -1); // se le roba a quien está antes en la mesa
  function revisa(g, ev) { for (const i of g.orden) if (!g.man[i].length && !g.sal.includes(i)) { g.sal.push(i); ev.sal = [...(ev.sal || []), i]; } const v = vivos(g); if (v.length < 2) { g.burra = v[0] || null; g.turno = null; } return g.burra !== null; }
  function mete(g, id, c, ev) { g.man[id] = g.man[id].filter(x => x !== c); const n = num(c), s = palo(c); if (!g.esc) g.esc = { s, lo: n, hi: n }; else n > g.esc.hi ? g.esc.hi = n : g.esc.lo = n; if (g.esc.lo === ini(s) && g.esc.hi === 12) { g.hechos.push(s); g.esc = null; ev.comp = s; abre(g); } }
  function poner(g, id, c) {
    if (g.turno !== id) return "noturno"; if (!g.man[id].includes(c) || !entra(g, c)) return "noentra"; const ev = g.ev = { n: ++g.n, k: "pone", id, c }; mete(g, id, c, ev); if (revisa(g, ev)) return;
    if (!(g.cfg.todas && !ev.comp && g.man[id].length && puede(g, id).length)) g.turno = sigue(g, id);
  }
  function robar(g, id, az) {
    if (g.turno !== id) return "noturno"; if (puede(g, id).length) return "tienes"; const de = deQuien(g, id), c = g.man[de][az(g.man[de].length)], ev = g.ev = { n: ++g.n, k: "roba", id, de, c };
    g.man[de] = g.man[de].filter(x => x !== c); g.man[id].push(c); if (entra(g, c)) { ev.ok = true; mete(g, id, c, ev); } if (revisa(g, ev)) return; g.turno = sigue(g, id);
  }
  function salir(g, id, az) { // sus cartas se reparten entre los que siguen jugando
    if (!g.orden.includes(id)) return; const m = g.man[id], t = g.turno === id ? sigue(g, id) : g.turno; g.man[id] = []; g.orden = g.orden.filter(i => i !== id); delete g.man[id]; g.sal = g.sal.filter(i => i !== id); const v = vivos(g);
    if (m.length && v.length) { const k = az(v.length); mezcla(m, az).forEach((c, i) => g.man[v[(i + k) % v.length]].push(c)); g.ev = { n: ++g.n, k: "sale", id, m: m.length }; } g.turno = t;
  }
  function solo(g, id, az) { // lo que haría la app: suelta donde tiene más, o roba
    const p = puede(g, id); if (!p.length) return robar(g, id, az); if (g.esc) { const q = c => g.man[id].filter(x => palo(x) === palo(c) && (num(c) > g.esc.hi ? num(x) > num(c) : num(x) < num(c))).length; return poner(g, id, mezcla(p, az).sort((a, b) => q(b) - q(a))[0]); }
    const n = c => g.man[id].filter(x => x !== AS && palo(x) === palo(c)).length, cerca = c => g.man[id].filter(x => palo(x) === palo(c) && Math.abs(num(x) - num(c)) === 1).length; return poner(g, id, mezcla(p, az).sort((a, b) => n(b) - n(a) || cerca(b) - cerca(a))[0]);
  }
  const orden = m => [...m].sort((a, b) => S.indexOf(palo(a)) - S.indexOf(palo(b)) || num(a) - num(b));
  function ver(g, id) { // lo que puede ver cada quien: nadie más se entera de qué carta se robó
    let ev = g.ev; if (ev && ev.k === "roba" && !ev.ok && g.burra === null && id !== ev.id && id !== ev.de) { const { c, ...q } = ev; ev = q; }
    return { turno: g.turno, orden: g.orden, mano: g.man[id] ? orden(g.man[id]) : null, cu: Object.fromEntries(g.orden.map(i => [i, g.man[i].length])), esc: g.esc, hechos: g.hechos, sal: g.sal, ev, puede: g.turno === id ? puede(g, id) : [], de: g.turno ? deQuien(g, g.turno) : null, burra: g.burra };
  }
  return { R, S, AS, num, palo, ini, crear, puede, poner, robar, salir, solo, ver, vivos, deQuien, orden };
})();
if (typeof module !== "undefined") module.exports = BU;

// Miles de partidas de La Burra: siempre termina, siempre queda el as de espadas y nadie ve cartas ajenas
const BU = require("./burra-motor"), A = require("assert"), az = n => Math.floor(Math.random() * n);
for (const lados of [true, false]) for (const todas of [false, true]) for (const n of [2, 3, 4, 6, 8, 12]) {
  let T = 0, mx = 0, rob = 0; const pierde = {}; for (let q = 0; q < 1500; q++) {
    const ids = Array.from({ length: n }, (_, i) => "j" + i), g = BU.crear(ids, { lados, todas }, az); let k = 0;
    while (g.burra === null) { A(k++ < 5000, "no termina"); const id = g.turno; A(id && g.man[id].length); if (Math.random() < .5) BU.solo(g, id, az); else { const p = BU.puede(g, id); p.length ? A(!BU.poner(g, id, p[az(p.length)])) : A(!BU.robar(g, id, az)); } if (g.ev.k === "roba") rob++;
      const c = Object.values(g.man).flat(), m = g.hechos.reduce((a, s) => a + 13 - BU.ini(s), 0) + (g.esc ? g.esc.hi - g.esc.lo + 1 : 0); A.equal(c.length + m, 52); A.equal(new Set(c).size, c.length); A(c.includes("As"));
      if (g.burra === null && g.ev.k === "roba" && !g.ev.ok) for (const z of ids) { const v = JSON.stringify(BU.ver(g, z)); if (z !== g.ev.id && z !== g.ev.de) A(!v.includes(`"${g.ev.c}"`)); } }
    A(g.man[g.burra].includes("As")); A.equal(g.sal.length, n - 1); T += k; mx = Math.max(mx, k); pierde[g.burra] = (pierde[g.burra] || 0) + 1;
  }
  const P = Object.values(pierde).map(x => x / 15); console.log(`${lados ? "ambos lados" : "en orden   "} ${todas ? "varias por turno" : "una por turno   "} ${String(n).padStart(2)} jugadores: ${(T / 1500).toFixed(0)} turnos (máx ${mx}), ${(rob / T * 100).toFixed(0)}% robos, pierde cada uno ${Math.min(...P).toFixed(0)}-${Math.max(...P).toFixed(0)}%`);
}
{ for (let q = 0; q < 2000; q++) { const ids = ["a", "b", "c", "d", "e"], g = BU.crear(ids, { lados: q % 2 > 0, todas: q % 3 > 0 }, az); for (let k = 0; k < az(60) && g.burra === null; k++) BU.solo(g, g.turno, az); if (g.burra !== null) continue; const s = g.orden[az(5)], v = BU.vivos(g).length - (g.man[s].length ? 1 : 0); if (v < 2) continue; const t = Object.values(g.man).flat().length; BU.salir(g, s, az); A.equal(Object.values(g.man).flat().length, t); A(g.turno && g.man[g.turno].length); let k = 0; while (g.burra === null) { A(k++ < 5000); BU.solo(g, g.turno, az); } } console.log("salidas a media partida: ok"); }

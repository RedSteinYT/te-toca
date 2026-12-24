// Miles de partidas de La Burra: siempre termina, siempre queda el as de espadas y nadie ve cartas ajenas
const BU = require("./burra-motor"), A = require("assert"), az = n => Math.floor(Math.random() * n);
for (const n of [2, 3, 4, 6, 8, 12]) {
  let T = 0, J = 0, mx = 0, seg = 0; const pierde = {}, ini = {}; for (let q = 0; q < 3000; q++) {
    const ids = Array.from({ length: n }, (_, i) => "j" + i), g = BU.crear(ids, {}, az); let k = 0, tu = 1, racha = 0; { const { id, c } = g.ev.ab; ini[c] = (ini[c] || 0) + 1; A(["Ah", "Ad", "Ac", "2s"].includes(c)); A(g.turno === id || !g.man[id].length); }
    while (g.burra === null) {
      A(k++ < 5000, "no termina"); const id = g.turno, p = BU.puede(g, id), e = { ...g.esc }, h = g.hechos.length; A(id && g.man[id].length); A(p.length < 2);
      if (p.length) { A.equal(BU.robar(g, id, az), "tienes"); A.equal(BU.num(p[0]), e.hi + 1); A(!BU.poner(g, id, p[0])); } else { for (const c of g.man[id]) A.equal(BU.poner(g, id, c), "noentra"); A(!BU.robar(g, id, az)); }
      const v = g.ev, bien = v.k === "pone" || v.ok; if (g.burra === null) {
        if (!bien) A.notEqual(g.turno, id, "un robo malo pasa el turno"); else if (v.comp) { A(v.ab && ["Ah", "Ad", "Ac", "2s"].includes(v.ab.c)); A(g.turno === v.ab.id || !g.man[v.ab.id].length); } else if (g.man[id].length) A.equal(g.turno, id, "si acierta, sigue jugando"); }
      racha = bien ? racha + 1 : 0; seg = Math.max(seg, racha); if (g.turno !== id) tu++;
      const c = Object.values(g.man).flat(), m = g.hechos.reduce((a, s) => a + 13 - BU.ini(s), 0) + (g.esc ? g.esc.hi - g.esc.lo + 1 : 0); A.equal(c.length + m, 52); A.equal(new Set(c).size, c.length); A(c.includes("As"));
      if (g.burra === null && g.ev.k === "roba" && !g.ev.ok) for (const z of ids) { const v = JSON.stringify(BU.ver(g, z)); A(!v.includes("faltan")); if (z !== g.ev.id && z !== g.ev.de) A(!v.includes(`"${g.ev.c}"`)); } }
    A(g.man[g.burra].includes("As")); A.equal(g.man[g.burra].length, 1); A.equal(g.sal.length, n - 1); T += tu; J += k; mx = Math.max(mx, tu); pierde[g.burra] = (pierde[g.burra] || 0) + 1;
  }
  const P = Object.values(pierde).map(x => x / 30); console.log(`${String(n).padStart(2)} jugadores: ${(T / 3000).toFixed(0)} turnos (máx ${mx}), ${(J / 3000).toFixed(0)} jugadas, racha más larga ${seg}, pierde cada uno ${Math.min(...P).toFixed(0)}-${Math.max(...P).toFixed(0)}%`, n === 4 ? JSON.stringify(ini) : "");
}
{ for (let q = 0; q < 2000; q++) { const ids = ["a", "b", "c", "d", "e"], g = BU.crear(ids, {}, az); for (let k = 0; k < az(60) && g.burra === null; k++) BU.solo(g, g.turno, az); if (g.burra !== null) continue; const s = g.orden[az(5)], v = BU.vivos(g).length - (g.man[s].length ? 1 : 0); if (v < 2) continue; const t = Object.values(g.man).flat().length; BU.salir(g, s, az); A.equal(Object.values(g.man).flat().length, t); A(g.turno && g.man[g.turno].length); let k = 0; while (g.burra === null) { A(k++ < 5000); BU.solo(g, g.turno, az); } } console.log("salidas a media partida: ok"); }


// Pausas largas: todos se van, el servidor se duerme (pierde la memoria) y vuelven rato después
const { Sala } = require("./sala"), A = require("assert"), mazo = Array.from({ length: 36 }, (_, i) => "d" + i), MIN = 60000;
const arma = (auto = 5, sola = false) => { let t = 1e6; const s = new Sala("ABCD", t); s.poner({ n: 3, prz: ["linea", "lleno"], auto, sola }); const u = ["Ana", "Luis", "Eva"].map(n => s.entrar(n, 0, t)); s.accion(u[0].id, "empezar", mazo, t); return { s, u, t }; };
const corre = (s, t, ms) => { for (const f = t + ms; t < f; t += 200) s.tic(t); return t; };
for (const [min, dormido] of [[0.2, true], [10, false], [20, true], [44, false], [600, true]]) {
  let { s, u, t } = arma(); t = corre(s, t, 21000); const i = s.i, car = JSON.stringify(s.jug[u[1].id].car); A(i >= 3); u.forEach(x => s.cayo(x.id, t)); const foto = JSON.parse(JSON.stringify(s.datos())), t0 = t;
  if (dormido) { t += min * MIN; s = Sala.de(foto, t, t - t0); s.sig = s.hasta = t + 6000; } else t = corre(s, t, min * MIN);
  A.equal(s.i, i, "no avanzó con todos fuera"); A(s.volver(u[1].id, u[1].tok, t)); // vuelve Luis, no Ana (que administraba)
  A.equal(JSON.stringify(s.jug[u[1].id].car), car); const larga = min > 1.5; A.equal(s.pausa, larga); t = corre(s, t, 21000); if (larga) A.equal(s.i, i, "espera en pausa"); else A(s.i > i);
  A.equal(s.adm, u[1].id, "Luis toma el mando"); if (larga) { A(!s.accion(u[1].id, "pausa", false, t)); t = corre(s, t, 6000); A(s.i > i); } A(s.volver(u[0].id, u[0].tok, t)); A.equal(s.vista(u[0].id, t).sal.length, s.i);
  console.log(`todos fuera ${min} min, servidor ${dormido ? "dormido" : "despierto"}: ok (${i} dibujos conservados${larga ? ", esperó en pausa" : ", siguió solo"})`);
}
{ let { s, u, t } = arma(5, true); while (s.fase !== "premio") t = corre(s, t, 200); u.forEach(x => s.cayo(x.id, t)); const o = JSON.parse(JSON.stringify(s.datos())); s = Sala.de(o, t += 30 * MIN, 30 * MIN); s.hasta = t + 6000; s.volver(u[2].id, u[2].tok, t); t = corre(s, t, 30000); A.equal(s.fase, "premio"); A.equal(s.adm, u[2].id); A(!s.accion(u[2].id, "seguir", null, t)); A.equal(s.fase, "juego"); A(!s.pausa); console.log("descanso justo al cantar bingo: ok"); }

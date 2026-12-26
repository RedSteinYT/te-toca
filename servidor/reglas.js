// Reglas cuando alguien se va: aviso, votación (empate es no), mínimo de jugadores y personas sin señal
const { JUEGOS } = require("./juegos"), A = require("assert"), PK = require("./poker-motor");
const mazo = { bingo: () => Array.from({ length: 36 }, (_, i) => "d" + i), probable: () => Array.from({ length: 40 }, (_, i) => ["f" + i, "r"]), impostor: () => Array.from({ length: 9 }, (_, i) => ({ w: "P" + i, c: "c", cn: "C", bg: "#123456" })), trivia: () => Array.from({ length: 5 }, (_, i) => ({ c: "geo", d: 1, t: "p" + i, o: ["a", "b", "c", "d"], a: "a", img: null })), poker: () => null, locos: () => null, dados: () => null, ludo: () => null, misterio: () => null, burra: () => null, escalera: () => null, seis: () => null };
const arma = (k, n) => { let t = 1e6; const s = new JUEGOS[k]("ABCD", t), u = Array.from({ length: n }, (_, i) => ({ ...s.entrar("J" + i, i, t) })); s.poner({ n: k === "trivia" ? 5 : 3, auto: 5, t: k === "trivia" ? 20 : 0 }); const e = s.hacer(u[0].id, "empezar", mazo[k](), t); A(!e, k + e); return { s, u, t }; };
const corre = (s, t, ms) => { for (const f = t + ms; t < f; t += 200) s.latido(t); return t; };
for (const k of ["bingo", "probable", "impostor", "trivia", "poker", "burra", "locos", "dados", "ludo", "misterio", "escalera", "seis"]) {
  const min = new JUEGOS[k]("A", 0).min; { const s = new JUEGOS[k]("ABCD", 1); s.poner({ n: 3 }); if (k === "trivia") s.poner({ n: 5 }); for (let i = 1; i < min; i++) s.entrar("a" + i, 0, 1); A.equal(s.hacer(s.adm, "empezar", mazo[k](), 1), "pocos"); }
  // 1. Se va el anfitrión y no alcanzan: termina sin votar, y todos saben por qué
  let { s, u, t } = arma(k, min); t = corre(s, t, 1000); s.irse(u[0].id, t); A(!s.enJuego()); A.equal(s.cierre.m, "minimo"); A.equal(s.cierre.q[0].n, "J0"); A.equal(s.extra(u[1].id, t).cierre.min, min); A.equal(s.adm, u[1].id);
  // 2. Alcanzan: se vota y todo se congela. Mayoría sí: sigue
  ({ s, u, t } = arma(k, min + 2)); t = corre(s, t, 1000); if (k === "impostor") { s.imp = [u[2].id]; } s.irse(u[0].id, t); A(s.consulta && s.enJuego()); const f = s.fase, foto = s.i; A.equal(s.hacer(u[1].id, "pausa", true, t), "consulta"); t = corre(s, t, 10000); A.equal(s.fase, f); A.equal(s.i, foto);
  u.slice(1).forEach((x, i) => s.hacer(x.id, "seguimos", i !== 0, t)); if (min + 1 > 2) { t = corre(s, t, 400); A(!s.consulta && s.enJuego(), k); }
  // 3. Empate: no
  s.irse(u[1].id, t); if (s.enJuego()) { const v = s.vivos(); v.forEach((i, q) => s.hacer(i, "seguimos", v.length % 2 && !q ? true : q % 2 === 0, t)); if (v.length % 2) { delete s.consulta.v[v[0]]; s.cayo(v[0], t); } t = corre(s, t, 400); A(!s.enJuego(), k + " empate"); A.equal(s.cierre.m, "votos"); A.equal(s.cierre.si, s.cierre.no); }
  // 4. Nadie vota en 30 s: también es empate
  ({ s, u, t } = arma(k, min + 1)); if (k === "impostor") s.imp = [u[1].id]; s.irse(u[0].id, t); t = corre(s, t, 29000); A(s.consulta); t = corre(s, t, 1500); A(!s.enJuego()); A.equal(s.cierre.m, "votos");
  // 5. Se van dos seguidos: una sola votación con ambos, y si con eso no alcanzan, termina
  ({ s, u, t } = arma(k, min + 2)); if (k === "impostor") s.imp = [u[2].id]; s.irse(u[0].id, t); s.hacer(u[2].id, "seguimos", true, t); s.irse(u[1].id, t); A.equal(s.consulta.q.length, 2); A.equal(Object.keys(s.consulta.v).length, 0); s.irse(u[2].id, t); A.equal(s.cierre.m, "minimo"); A.equal(s.cierre.q.length, 3);
  // 6. Sin señal: al minuto se vota; si vuelve antes de decidir, se cancela y sigue
  ({ s, u, t } = arma(k, min + 1)); if (k === "impostor") s.imp = [u[1].id]; s.cayo(u[0].id, t); t = corre(s, t, 50000); if (s.enJuego()) { A(!s.consulta); t = corre(s, t, 11000); A(s.consulta && s.consulta.q[0].m === "ausente", k); A(s.regresa(u[0].id, u[0].tok, t)); A(!s.consulta && s.enJuego()); }
  // 7. Sin señal y sin él no alcanzan: se le espera 2 minutos; si vuelve, sigue; si no, termina
  ({ s, u, t } = arma(k, min)); if (k === "impostor") s.imp = [u[1].id]; if (k !== "bingo") s.hasta && (s.hasta += 1e7); s.cayo(u[0].id, t); t = corre(s, t, 61000); if (s.enJuego()) { A(s.faltan, k); t = corre(s, t, 30000); A(s.regresa(u[0].id, u[0].tok, t)); t = corre(s, t, 400); A(!s.faltan && s.enJuego()); s.cayo(u[0].id, t); t = corre(s, t, 185000); A(!s.enJuego()); A.equal(s.cierre.m, "minimo"); }
  // 8. En pausa nadie es "ausente": se puede ir por un té
  ({ s, u, t } = arma(k, min + 1)); s.hacer(u[0].id, "pausa", true, t); s.cayo(u[1].id, t); t = corre(s, t, 300000); A(!s.consulta && !s.faltan && s.pausa);
  // 9. Sacar a alguien no se vota, pero el mínimo cuenta
  ({ s, u, t } = arma(k, min + 1)); if (k === "impostor") s.imp = [u[1].id]; A(!s.hacer(u[0].id, "sacar", u[min].id, t)); A(!s.consulta && s.enJuego()); s.hacer(u[0].id, "sacar", u[min - 1].id, t); A(!s.enJuego());
  // 10. El servidor se reinicia en plena votación
  ({ s, u, t } = arma(k, min + 1)); if (k === "impostor") s.imp = [u[1].id]; s.irse(u[0].id, t); s = JUEGOS[k].de(JSON.parse(JSON.stringify(s.datos())), t += 5000, 5000); s.respiro(t + 6000); u.slice(1).forEach(x => A(s.regresa(x.id, x.tok, t))); A(s.consulta); u.slice(1).forEach(x => s.hacer(x.id, "seguimos", true, t)); t = corre(s, t, 400); A(!s.consulta && s.enJuego());
  console.log(k, "mínimo", min, "ok");
}
{ const { s, u, t } = arma("poker", 4); s.hacer(s.g.round.turn, "apostar", { n: 1, s: 0, k: "call" }, t); s.irse(u[0].id, t); s.irse(u[1].id, t); A.equal(s.fase, "espera"); }
{ let { s, u, t } = arma("poker", 4); while (s.fase === "mano") { t += 2500; const r = s.g.round; if (r.turn) s.hacer(r.turn, "apostar", { n: r.n, s: r.street, k: "call" }, t); s.latido(t); if (s.g.round && s.g.round.turn) { const q = s.g.round; s.hacer(q.turn, "apostar", { n: q.n, s: q.street, k: "call" }, t); } } s.hacer(s.adm, "otra", null, t); s.irse(u[0].id, t); s.irse(u[1].id, t); A.equal(s.fase, "fin"); A.equal(s.g.round, null); const n = PK.nets(s.g); A.equal(PK.r2(n.reduce((a, x) => a + x.net, 0)), 0); console.log("poker: ronda a medias devuelta, cuentas en cero"); }
// Misterio: quien acusa mal sigue en la mesa; la partida no se congela y el último puede resolver el caso
for (const n of [2, 3, 4]) {
  const mal = s => { const o = s.g.sol; return { a: "acusar", s: o.s, arma: o.a, l: o.l === "l0" ? "l1" : "l0" }; }, libre = s => { s.g.pos[s.g.per[s.g.turno]] = -2; };
  let { s, u, t } = arma("misterio", n); t = corre(s, t, 1000);
  for (let i = 1; i < n; i++) { const id = s.g.turno; libre(s); const e = s.hacer(id, "j", mal(s), t); A(!e, "acusa " + e); t = corre(s, t, 5000); A(!s.faltan && !s.consulta && s.fase === "juego" && s.enJuego(), `misterio de ${n}, acusación ${i}`); A.equal(s.g.fuera.length, i); }
  const ult = s.g.turno, foto = JSON.stringify(s.datos()); A(!s.g.fuera.includes(ult)); t = corre(s, t, 70000); A(!s.faltan && s.enJuego());
  { libre(s); const z = s.g.sol, e = s.hacer(ult, "j", { a: "acusar", s: z.s, arma: z.a, l: z.l }, t); A(!e, e); t = corre(s, t, 4000); A.equal(s.fase, "fin"); A.deepEqual(s.g.fin.g, [ult]); }
  // se va alguien que ya había fallado: con dos o más en la mesa sigue; si queda uno solo, termina y se dice por qué
  s = JUEGOS.misterio.de(JSON.parse(foto), t, 0); s.orden.forEach(i => { s.jug[i].on = true; }); s.irse(s.g.fuera[0], t); t = corre(s, t, 2000); if (n > 2) A(s.enJuego() && !s.faltan && !s.consulta); else { A(!s.enJuego()); A.equal(s.cierre.m, "minimo"); }
  // se va el último que podía resolverlo: termina
  s = JUEGOS.misterio.de(JSON.parse(foto), t, 0); s.orden.forEach(i => { s.jug[i].on = true; }); s.irse(ult, t); t = corre(s, t, 2000); A(!s.enJuego()); A.equal(s.cierre.m, "minimo");
}
console.log("OK");

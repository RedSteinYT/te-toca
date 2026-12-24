// Miles de jugadas al azar en cada juego, con caídas, salidas, entradas tarde y reinicios. Revisa que nada se trabe, se filtre ni se pierda.
const { JUEGOS } = require("./juegos"), PK = require("./poker-motor"), BU = require("./burra-motor"), A = require("assert"), R = n => Math.floor(Math.random() * n), el = a => a[R(a.length)];
const mazos = { probable: () => Array.from({ length: 80 }, (_, i) => ["frase " + i, "r" + i % 9]), impostor: () => Array.from({ length: 40 }, (_, i) => ({ w: "Palabra" + i, c: "c" + i % 4, cn: "Categoría " + i % 4, bg: "#12345" + i % 4 })), trivia: s => Array.from({ length: s.cfg.n }, (_, i) => ({ c: "geo", d: 1 + i % 3, t: "pregunta " + i, o: ["CORRECTA" + i, "b", "c", "d"], a: "CORRECTA" + i, img: null })), poker: () => null, burra: () => null };
const jug = { probable: s => ["voto", el(s.orden)], impostor: (s, i) => s.fase === "voto" ? ["voto", el(s.orden)] : s.fase === "adivina" ? ["adivinar", Math.random() < .5 ? s.w.w.toUpperCase() : "nada"] : ["listo"], trivia: s => ["resp", { i: s.i, k: R(4) }],
  poker: (s, i) => { if (s.fase === "res") return Math.random() < .3 ? ["sumar"] : ["descanso", Math.random() < .2]; const R0 = s.g.round, o = R0.turn && PK.options(s.g); return ["apostar", { n: R0.n, s: R0.street, k: el(["call", "call", "call", "call", "fold", "raise", "allin"]), to: o ? PK.r2(o.min + R(3)) : 0 }]; } };
jug.burra = (s, i) => { const id = s.g.turno || i, p = s.g.turno ? BU.puede(s.g, id) : []; return p.length ? ["poner", el(p)] : ["robar"]; };
const jefe = { burra: ["nada"], probable: ["siguiente", "siguiente", "cerrar", "cambiar"], impostor: ["avanzar"], trivia: ["seguir", "anular"], poker: ["otra", "otra", "otra", "mas"] };
const dinero = s => { const g = s.g; if (!g) return; let a = 0, b = 0; for (const i in g.info) { const f = g.info[i]; a += f.stack; b += f.gain - f.loss; } A(Math.abs(b) < .011, "cuentas " + b); if (g.round) for (const i of g.round.order) a += g.round.p[i].total; return PK.r2(a); };
for (const k of (process.argv[2] ? [process.argv[2]] : ["probable", "impostor", "trivia", "poker", "burra"])) {
  const cortes = { minimo: 0, votos: 0 }; let fines = 0, errores = {}, trabas = 0;
  for (let q = 0; q < 250; q++) {
    let t = 1e6, s = new JUEGOS[k]("ABCD", t); const tok = {}; for (let i = 0; i < 3 + R(6); i++) { const r = s.entrar("J" + i, i, t); tok[r.id] = r.tok; }
    s.poner(k === "poker" ? { pozo: el([5, 10, 20]), sb: el([.1, .2, .5]), rounds: el([0, 3, 6]), t: el([0, 30]) } : k === "trivia" ? { n: 5, t: 15 } : k === "impostor" ? { imps: R(3), hint: Math.random() < .5, t: el([0, 120]) } : { max: 10, t: el([0, 20]) });
    const e = s.accion(s.adm, "empezar", mazos[k](s), t); A(!e, e); let mov = 0, prev = "", quieto = 0;
    while (s.enJuego() && mov++ < 6000) {
      t += 200 + R(1500); s.latido(t); if (!s.orden.length || !s.enJuego()) break; const i = el(s.orden), x = Math.random();
      if (s.consulta && Math.random() < .5) { const z = el(s.orden); if (s.jug[z].on) s.hacer(z, "seguimos", Math.random() < .75, t); if (s.cierre && s.cierre.m === "votos") cortes.votos++; continue; }
      if (x < .02) s.cayo(i, t); else if (x < .06) { const c = s.orden.find(z => !s.jug[z].on); if (c) A(s.regresa(c, tok[c], t)); } else if (x < .062 && s.orden.length > 1) { const n = s.orden.length, e = s.enJuego(); s.irse(i, t); if (e && k !== "burra" && n - 1 < s.min) { A(!s.enJuego() && s.cierre.m === "minimo"); cortes.minimo++; } }
      else if (x < .067 && s.orden.length < 9) { const r = s.entrar("N" + mov, 0, t); tok[r.id] = r.tok; } else if (x < .072) { const o = JSON.parse(JSON.stringify(s.datos())); s = JUEGOS[k].de(o, t, R(2) * 100000); for (const z of s.orden) if (Math.random() < .8) s.regresa(z, tok[z], t); s.respiro(t + 6000); if (!s.vivos().length) s.regresa(s.orden[0], tok[s.orden[0]], t); }
      else if (x < .2 && s.jug[s.adm]) { const a = s.pausa ? "pausa" : el(jefe[k]), r = s.hacer(s.adm, a, a === "pausa" ? false : a === "mas", t); if (r) errores[r] = 1; }
      else if (s.jug[i].on) { const [a, v] = jug[k](s, i), r = s.hacer(i, a, v, t); if (r) errores[r] = 1; }
      if (k === "poker" && s.orden.length) { const z = s.g && s.g.round ? s.g.round.turn || s.orden[0] : s.orden[0]; if (s.jug[z] && s.jug[z].on && s.fase === "mano" && s.g.round.turn === z) { const [a, v] = jug[k](s, z); s.hacer(z, a, v, t); } dinero(s); if (s.fase === "res" && s.g.n > 12) s.hacer(s.adm, "terminar", null, t); }
      if (k === "burra" && s.fase === "juego") { const z = s.g.turno; if (s.jug[z] && s.jug[z].on && Math.random() < .7) { const [a, v] = jug.burra(s, z); s.hacer(z, a, v, t); } if (s.g && s.fase === "juego") { A(Object.values(s.g.man).flat().includes("As")); for (const i of s.orden) { const v = JSON.stringify(s.vista(i, t)); for (const o of s.orden) if (o !== i && s.g.man[o] && !(s.g.ev && s.g.ev.k === "roba")) for (const c of s.g.man[o]) A(!v.includes(`"${c}"`), "carta ajena"); } } }
      const f = s.fase + s.paso; quieto = f === prev ? quieto + 1 : 0; prev = f; if (quieto > 700) { trabas++; console.log("traba", k, s.fase, s.pausa, s.vivos().length); break; }
      for (const z of s.orden) { const v = JSON.stringify(s.vista(z, t)); A(!/"tok"|"pre"/.test(v));
        if (k === "trivia" && ["previa", "pregunta"].includes(s.fase)) A(!/"a":"CORR/.test(v)); if (k === "impostor" && s.enJuego()) { A(!/"imp":/.test(v)); if (s.imp.includes(z) || !s.en.includes(z)) A(!v.includes(s.w.w + '"'), "se filtró la palabra"); }
        if (k === "poker" && s.fase === "mano") { const C = s.g.round.cards, vis = [...C.board.slice(0, [0, 3, 4, 5][s.g.round.street]), ...(C.hole[z] || [])], sec = [...C.board, ...Object.values(C.hole).flat()].filter(c => !vis.includes(c)); for (const c of sec) A(!v.includes(`"${c}"`), "se filtró " + c); }
        if (k === "probable" && s.fase === "voto") A(!/"c":\{/.test(v)); }
    }
    if (s.cierre && s.cierre.m === "votos") cortes.votos++; if (!s.enJuego()) fines++; if (s.fase === "fin") { if (k === "poker") dinero(s); if (k === "trivia") for (const i of s.orden) A.equal(s.tabla[i].ok + s.tabla[i].bad + s.tabla[i].pass <= s.pr.length, true); }
  }
  console.log(k, "terminadas", fines, "de 250, trabadas", trabas, JSON.stringify(cortes), Object.keys(errores).join(" ")); A(!trabas);
}
console.log("OK");

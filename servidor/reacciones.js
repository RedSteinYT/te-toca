// Reacciones de las salas: pasan de un celular a los demás sin tocar la partida ni guardarse.
// También lleva la cuenta de a quién espera la mesa y desde cuándo: solo se puede despertar a quien de verdad demora.
const PK = require("./poker-motor"), MO = require("./motores");
const LISTA = ["aplauso", "jugadon", "bien", "crack", "cinco", "risa", "casi", "bostezo", "suerte", "canchita", "violin", "miedo", "x1", "x2", "x3", "toca"]; // x1, x2 y x3 son las tres propias del juego de la sala: cada celular sabe cuáles son (gestos.js)
const CADA = 700, DEMORA = 20000, LLAMA = 58000, TOPE = 10; // cada cuánto puede reaccionar alguien (el celular espera un poco más: 1.1 s), cuándo se le puede despertar, cada cuánto se puede llamar, y cuántas caben en la sala cada 2 segundos
const D = new WeakMap(), de = s => { let d = D.get(s); if (!d) D.set(s, d = { esp: new Map(), ult: new Map(), lla: new Map(), ven: [] }); return d; };

// A quién espera la mesa ahora mismo. Quien no tiene señal no cuenta: por esa persona juega la app
function esperan(s) {
  if (s.pausa || s.consulta || s.faltan) return []; const f = s.fase, g = s.g, on = l => l.filter(i => s.jug[i] && s.jug[i].on), sin = q => s.orden.filter(i => !q[i]);
  if (f === "espera" || f === "fin") return s.orden.length >= s.min ? on([s.adm]) : []; // puede empezar y no empieza
  switch (s.juego) {
    case "bingo": return f === "juego" && !s.cfg.auto ? on([s.adm]) : [];
    case "probable": return on(f === "voto" ? sin(s.votos) : f === "res" ? [s.adm] : []);
    case "impostor": return on(f === "palabra" ? s.siguen().filter(i => !s.listo[i]) : f === "voto" ? s.siguen().filter(i => !s.votos[i]) : f === "adivina" && s.ult ? [s.ult.id] : []);
    case "trivia": return f === "pregunta" ? on(sin(s.res)) : [];
    case "poker": return on(f === "res" ? [s.adm] : f === "mano" && g && g.round && !PK.done(g) ? [g.round.turn] : []);
    case "burra": return f === "juego" && g ? on([g.turno]) : [];
    default: { const M = MO[s.juego]; return M && f === "juego" && g && !g.fin ? on(M.quien(g)) : []; }
  }
}
// Cada vez que algo cambia. Quien acaba de jugar empieza de cero, aunque le toque otra vez
function anota(s, t, jugo) { const E = de(s).esp, L = new Set(esperan(s)); if (jugo) E.delete(jugo); for (const i of [...E.keys()]) if (!L.has(i)) E.delete(i); for (const i of L) if (!E.has(i)) E.set(i, t); }
const vista = (s, t) => [...de(s).esp].map(([i, d]) => [i, t - d]);
// ¿Pasa esta reacción? Devuelve lo que reciben los demás, o nada
function pasa(s, id, m, t) {
  const d = de(s), a = m.a == null ? null : m.a; if (!LISTA.includes(m.r) || !s.jug[id] || a !== null && (typeof a !== "string" || a === id || !Object.hasOwn(s.jug, a))) return null;
  if (t - (d.ult.get(id) || 0) < CADA || dibuja(s, id)) return null; d.ven = d.ven.filter(x => t - x < 2000); if (d.ven.length >= TOPE) return null;
  if (m.r === "toca") { if (!a || !d.esp.has(a) || t - d.esp.get(a) < DEMORA - 1500 || t - (d.lla.get(id) || 0) < LLAMA) return null; d.lla.set(id, t); }
  d.ult.set(id, t); d.ven.push(t); return { t: "re", de: id, r: m.r, a };
}
const dibuja = (s, id) => s.juego === "pinta" && s.fase === "juego" && !!s.g && s.g.fase === "dibuja" && s.g.turno === id; // quien dibuja no puede dar pistas con caras
module.exports = { LISTA, esperan, anota, vista, pasa };

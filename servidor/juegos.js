// Los demás juegos de las salas. Comparten entrar, volver, pausa y administrador; cada uno pone sus reglas.
const { Sala, azar, mezcla, ESPERA_ADM } = require("./sala"), PK = require("./poker-motor"), BJ = require("./baraja"), BU = require("./burra-motor"), MO = require("./motores");
const uno = (v, op, x) => op.includes(v) ? v : x, txt = (x, n) => typeof x === "string" && x.length > 0 && x.length <= n, slug = x => x == null || (typeof x === "string" && /^[a-z0-9-]{1,40}$/.test(x));
const llano = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/^\s*(el|la|los|las|un|una|unos|unas)\s+/, "").replace(/\s+/g, " ").trim();

class Mesa extends Sala {
  constructor(cod, ahora) { super(cod, ahora); for (const k of ["mazo", "ord", "i", "p", "gan", "sig"]) delete this[k]; Object.assign(this, { paso: 0, lim: 0, queda: 0, cfg: {}, hasta: 0 }); }
  static de(o, t, hueco) { const s = super.de(o, t, hueco); if (s.pausa) s.queda = Math.max(s.queda, s.lim); return s; }
  volver(id, tok, t) { const p = this.pausa, r = super.volver(id, tok, t); if (r && !p && this.pausa) this.queda = this.lim; return r; }
  enJuego() { return this.fase !== "espera" && this.fase !== "fin"; }
  avance() { return this.ronda * 1e6 + this.paso; }
  respiro(h) { if (this.hasta && !this.pausa) this.hasta = Math.max(this.hasta, h); }
  repartir(id) { this.nuevo(id); }
  congela(t) { if (!this.pausa) this.queda = this.hasta ? Math.max(0, this.hasta - t) : 0; this.paso++; }
  descongela(t) { if (!this.pausa && this.hasta) this.hasta = t + Math.max(4000, this.queda); this.paso++; }
  cortar(t) { this.a("espera", 0, t); }
  nuevo() {} // alguien entra con el juego empezado
  poner() {}
  a(fase, ms, ahora) { this.fase = fase; this.lim = ms || 0; this.hasta = ms ? ahora + ms : 0; this.paso++; }
  accion(id, a, x, ahora) {
    const j = this.jug[id], jefe = id === this.adm, libre = !this.enJuego(); if (!j) return "fuera"; this.toco = ahora; let e;
    switch (a) {
      case "ajustes": e = !jefe ? "jefe" : !libre ? "empezada" : (this.poner(x), 0); break;
      case "ceder": e = !jefe ? "jefe" : !this.jug[x] ? "mal" : (this.adm = x, 0); break;
      case "sacar": e = !jefe || x === id ? "jefe" : !this.jug[x] ? "mal" : (this.salir(x, ahora), 0); break;
      case "mover": { const i = this.orden.indexOf(x && x.id), k = i + (x && x.d === 1 ? 1 : -1); e = !jefe ? "jefe" : !libre ? "empezada" : i < 0 || !this.orden[k] ? "mal" : ([this.orden[i], this.orden[k]] = [this.orden[k], this.orden[i]], 0); break; }
      case "pausa": e = !jefe ? "jefe" : libre ? "no" : !!x === this.pausa ? "no" : 0; if (!e) { this.pausa = !!x; if (x) this.queda = this.hasta ? Math.max(0, this.hasta - ahora) : 0; else if (this.hasta) this.hasta = ahora + Math.max(3000, this.queda); } break;
      case "empezar": e = !jefe ? "jefe" : !libre ? "empezada" : this.orden.length < this.min ? "pocos" : this.empezar(x, ahora); if (!e) { this.ronda++; this.pausa = false; } break;
      default: e = this.pausa ? "pausa" : this.jugada(id, a, x, ahora, jefe);
    }
    if (e) return e; this.v++; this.paso++;
  }
  salir(id, ahora = Date.now()) { if (!this.jug[id]) return; super.salir(id); this.paso++; if (this.enJuego() && this.orden.length) this.seFue(id, ahora); }
  seFue() {}
  tic(ahora) {
    const v = this.v, on = this.vivos(), ad = this.jug[this.adm];
    if (ad && !ad.on && ahora - ad.fue > ESPERA_ADM && on.length) { this.adm = on[0]; this.v++; }
    if (on.length && this.enJuego() && !this.pausa) { if (this.reloj(ahora)) { this.v++; this.paso++; } else if (this.hasta && ahora >= this.hasta) { this.hasta = 0; this.vence(ahora); this.v++; this.paso++; } }
    return this.v !== v;
  }
  reloj() { return false; } // lo que puede pasar sin que nadie toque nada
  vence() {}
  vista(id, ahora) {
    return { juego: this.juego, sala: this.cod, v: this.v, fase: this.fase, ronda: this.ronda, yo: id, adm: this.adm, cfg: this.cfg, pausa: this.pausa, lim: this.lim, resta: this.hasta ? this.pausa ? this.queda : Math.max(0, this.hasta - ahora) : 0, ido: this.ido,
      jug: this.orden.map(i => { const q = this.jug[i]; return { id: i, n: q.n, c: q.c, on: q.on, ...this.deCada(i) }; }), ...this.ver(id, ahora) };
  }
  deCada() { return {}; }
  ver() { return {}; }
  nom(i) { const j = this.jug[i] || this.ido[i]; return j ? j.n : ""; }
}

// ---------- ¿Quién es más probable?: voto secreto y simultáneo ----------
class Probable extends Mesa {
  constructor(c, t) { super(c, t); Object.assign(this, { juego: "probable", min: 3, cfg: { max: 10, t: 30 }, fr: [], n: 0, votos: {}, hits: [] }); }
  poner(c) { if (!c || typeof c !== "object") return; this.cfg.max = uno(c.max, [10, 20, 30, 0], this.cfg.max); this.cfg.t = uno(c.t, [20, 30, 0], this.cfg.t); }
  empezar(x, t) { if (!Array.isArray(x) || !x.length || x.length > 90 || !x.every(f => Array.isArray(f) && txt(f[0], 90) && txt(f[1], 20))) return "mazo"; this.fr = x.map(f => [f[0], f[1]]); this.n = 0; this.hits = []; this.frase(t); }
  frase(t) { this.votos = {}; this.a("voto", this.cfg.t * 1000, t); }
  total() { return this.cfg.max ? Math.min(this.cfg.max, this.fr.length) : this.fr.length; }
  cerrar(t) {
    const c = {}; for (const v of Object.values(this.votos)) if (this.jug[v]) c[v] = (c[v] || 0) + 1; const m = Math.max(0, ...Object.values(c)), ids = m ? Object.keys(c).filter(i => c[i] === m) : [];
    this.hits.push({ t: this.fr[this.n][0], r: this.fr[this.n][1], ids, c, d: azar(8) }); this.a("res", 0, t);
  }
  reloj(t) { if (this.fase === "voto") { const on = this.vivos(); if (on.length && on.every(i => this.votos[i]) && Object.keys(this.votos).length >= Math.min(2, on.length)) { this.cerrar(t); return true; } } return false; }
  vence(t) { if (this.fase === "voto") this.cerrar(t); }
  jugada(id, a, x, t, jefe) {
    if (a === "voto") { if (this.fase !== "voto") return "tarde"; if (!this.jug[x]) return "mal"; this.votos[id] = x; return; }
    if (!jefe) return "jefe";
    if (a === "cerrar") { if (this.fase !== "voto") return "no"; if (!Object.keys(this.votos).length) return "sinvotos"; this.cerrar(t); return; }
    if (a === "cambiar") { if (this.fase !== "voto") return "no"; if (this.fr.length < 2) return "sinfrases"; const [f] = this.fr.splice(this.n, 1); if (this.n >= this.fr.length) { this.fr.push(f); return "sinfrases"; } this.frase(t); return; }
    if (a === "siguiente") { if (this.fase !== "res") return "no"; if (this.n + 1 >= this.total()) { this.a("fin", 0, t); return; } this.n++; this.frase(t); return; }
    if (a === "terminar") { if (!this.hits.length) { this.a("espera", 0, t); return; } this.a("fin", 0, t); return; }
    return "mal";
  }
  cortar(t) { this.a(this.hits.length ? "fin" : "espera", 0, t); }
  seFue(id) { delete this.votos[id]; for (const k in this.votos) if (this.votos[k] === id) delete this.votos[k]; }
  deCada(i) { return { ya: this.fase === "voto" && !!this.votos[i] }; }
  ver(id) { const f = this.enJuego() ? this.fr[this.n] : null; return { n: this.n + 1, tot: this.total(), inf: !this.cfg.max, t: f && f[0], mio: this.votos[id] || null, hits: this.fase === "fin" ? this.hits : this.fase === "res" ? this.hits.slice(-1) : [], hay: this.hits.length }; }
}

// ---------- Impostor: palabra secreta en cada celular ----------
const maxImp = n => Math.max(1, Math.min(4, Math.floor((n - 1) / 2)));
class Impostor extends Mesa {
  constructor(c, t) { super(c, t); Object.assign(this, { juego: "impostor", min: 3, cfg: { imps: 0, hint: true, t: 180 }, w: null, en: [], imp: [], out: [], primero: null, listo: {}, votos: {}, ult: null, adiv: null, gana: null, pts: {} }); }
  poner(c) { if (!c || typeof c !== "object") return; this.cfg.imps = uno(c.imps, [0, 1, 2, 3, 4], this.cfg.imps); this.cfg.hint = uno(c.hint, [true, false], this.cfg.hint); this.cfg.t = uno(c.t, [120, 180, 300, 0], this.cfg.t); }
  empezar(x, t) { // el celular manda varias palabras y el servidor elige: ni quien administra la conoce
    if (!Array.isArray(x) || !x.length || x.length > 80 || !x.every(w => w && txt(w.w, 40) && txt(w.c, 20) && txt(w.cn, 30) && /^#[0-9A-Fa-f]{6}$/.test(w.bg))) return "mazo";
    const p = x[azar(x.length)], ot = x.filter(q => q.c !== p.c); this.w = { w: p.w, c: p.c, cn: p.cn, bg: p.bg }; this.w.fake = this.cfg.hint || !ot.length ? p.bg : ot[azar(ot.length)].bg;
    this.en = [...this.orden]; const n = this.en.length, k = Math.min(maxImp(n), this.cfg.imps || (n >= 12 ? 3 : n >= 7 ? 2 : 1)); this.imp = mezcla(this.en).slice(0, k); this.out = []; this.ult = this.adiv = this.gana = null; this.listo = {}; this.primero = mezcla(this.en)[0]; this.a("palabra", 60000, t);
  }
  siguen() { return this.en.filter(i => !this.out.includes(i)); }
  aqui() { return this.siguen().filter(i => this.jug[i] && this.jug[i].on); }
  charla(t, otra) { if (otra) this.primero = mezcla(this.aqui().length ? this.aqui() : this.siguen())[0]; this.listo = {}; this.a("charla", this.cfg.t * 1000, t); }
  votar(t) { this.votos = {}; this.a("voto", 60000, t); }
  quedan() { const s = this.siguen(), i = s.filter(x => this.imp.includes(x)).length; return { i, b: s.length - i }; }
  acabar(g, t) { this.gana = g; const b = g === "inocentes"; for (const i of this.en) { const im = this.imp.includes(i); this.pts[i] = (this.pts[i] || 0) + (b && !im ? 1 : !b && im ? 2 : 0); } this.a("fin", 0, t); }
  contar(t) {
    const c = {}; for (const [i, v] of Object.entries(this.votos)) if (this.siguen().includes(v) && this.siguen().includes(i)) c[v] = (c[v] || 0) + 1; const m = Math.max(0, ...Object.values(c)), top = Object.keys(c).filter(i => c[i] === m);
    if (top.length !== 1) { this.ult = { id: null, c }; this.a("sale", 0, t); return; }
    const id = top[0], era = this.imp.includes(id); this.out.push(id); this.ult = { id, c, era }; const q = this.quedan();
    if (era && !q.i) return this.a("adivina", 60000, t); if (!era && q.i >= q.b) return this.acabar("impostor", t); this.a("sale", 0, t);
  }
  reloj(t) {
    const on = this.aqui(); if (!on.length) return false;
    if (this.fase === "palabra" && on.every(i => this.listo[i])) { this.charla(t); return true; }
    if (this.fase === "charla" && on.filter(i => this.listo[i]).length * 2 > on.length) { this.votar(t); return true; }
    if (this.fase === "voto" && on.every(i => this.votos[i])) { this.contar(t); return true; }
    if (this.fase === "sale" && on.filter(i => this.listo[i]).length * 2 > on.length) { this.charla(t, true); return true; } return false;
  }
  vence(t) { if (this.fase === "palabra") this.charla(t); else if (this.fase === "charla") this.votar(t); else if (this.fase === "voto") this.contar(t); else if (this.fase === "adivina") this.acabar("inocentes", t); }
  a(f, ms, t) { if (f === "sale") this.listo = {}; super.a(f, ms, t); }
  jugada(id, a, x, t, jefe) {
    const vive = this.siguen().includes(id);
    if (a === "listo") { if (!["palabra", "charla", "sale"].includes(this.fase)) return "no"; if (!vive) return "miras"; if (x === false) delete this.listo[id]; else this.listo[id] = 1; return; }
    if (a === "voto") { if (this.fase !== "voto") return "tarde"; if (!vive) return "miras"; if (x === id || !this.siguen().includes(x)) return "mal"; this.votos[id] = x; return; }
    if (a === "adivinar") { if (this.fase !== "adivina" || !this.ult || this.ult.id !== id) return "no"; if (!txt(x, 40)) return "mal"; this.adiv = x.replace(/[<>\u0000-\u001f]/g, "").trim(); this.acabar(llano(this.adiv) && llano(this.adiv) === llano(this.w.w) ? "robo" : "inocentes", t); return; }
    if (!jefe) return "jefe";
    if (a === "avanzar") { if (this.fase === "palabra") this.charla(t); else if (this.fase === "charla") this.votar(t); else if (this.fase === "voto") { if (!Object.keys(this.votos).length) return "sinvotos"; this.contar(t); } else if (this.fase === "sale") this.charla(t, true); else return "no"; return; }
    if (a === "terminar") { this.a("espera", 0, t); return; }
    return "mal";
  }
  accion(id, a, x, t) { // si el impostor escribió la palabra de otra forma, quien administra puede darla por buena
    if (a !== "valer") return super.accion(id, a, x, t); if (id !== this.adm) return "jefe"; if (this.fase !== "fin" || this.gana !== "inocentes" || !this.adiv) return "no";
    for (const i of this.en) this.pts[i] = (this.pts[i] || 0) + (this.imp.includes(i) ? 2 : -1); this.gana = "robo"; this.toco = t; this.v++; this.paso++;
  }
  seFue(id, t) {
    if (!this.siguen().includes(id)) return; delete this.listo[id]; delete this.votos[id]; for (const k in this.votos) if (this.votos[k] === id) delete this.votos[k];
    if (this.fase === "adivina") return; this.out.push(id); const q = this.quedan(); if (!q.i) this.acabar("inocentes", t); else if (q.i >= q.b) this.acabar("impostor", t); else if (this.primero === id) this.primero = this.siguen()[0];
  }
  deCada(i) { const f = this.fase; return { en: this.en.includes(i), fuera: this.out.includes(i), ya: f === "voto" ? !!this.votos[i] : ["palabra", "charla", "sale"].includes(f) ? !!this.listo[i] : false, p: this.pts[i] || 0 }; }
  ver(id) {
    const im = this.imp.includes(id), en = this.en.includes(id), f = this.fase, w = this.w, q = this.quedan(); if (!w || f === "espera") return { imps: 0 };
    const mia = f === "fin" ? null : !en ? null : im ? { im: true, pista: this.cfg.hint ? w.cn : null, bg: w.fake } : { w: w.w, c: w.c, bg: w.bg };
    return { mia, juega: en && !this.out.includes(id), primero: this.primero, imps: this.imp.length, qi: q.i, qn: q.i + q.b, mio: this.votos[id] || null, ult: ["sale", "adivina"].includes(f) ? this.ult : null, ...(f === "fin" ? { w, imp: this.imp, gana: this.gana, adiv: this.adiv, en: this.en } : {}) };
  }
}

// ---------- Trivia: todos responden a la vez ----------
class Trivia extends Mesa {
  constructor(c, t) { super(c, t); Object.assign(this, { juego: "trivia", min: 2, cfg: { n: 10, t: 20 }, pr: [], i: 0, res: {}, tabla: {} }); }
  poner(c) { if (!c || typeof c !== "object") return; this.cfg.n = uno(c.n, [5, 10, 15], this.cfg.n); this.cfg.t = uno(c.t, [15, 20, 30], this.cfg.t); }
  cero() { return { p: 0, ok: 0, bad: 0, pass: 0, ms: 0 }; }
  empezar(x, t) {
    if (!Array.isArray(x) || x.length !== this.cfg.n || !x.every(q => q && txt(q.c, 5) && [1, 2, 3].includes(q.d) && txt(q.t, 260) && Array.isArray(q.o) && q.o.length === 4 && q.o.every(o => txt(o, 90)) && new Set(q.o).size === 4 && q.o.includes(q.a) && slug(q.img))) return "mazo";
    this.pr = x.map(q => ({ c: q.c, d: q.d, t: q.t, o: mezcla(q.o), a: q.a, img: q.img || null })); this.i = 0; this.tabla = {}; this.orden.forEach(i => this.tabla[i] = this.cero()); this.res = {}; this.a("previa", 5000, t);
  }
  nuevo(id) { this.tabla[id] = this.cero(); }
  cerrar(t) {
    const q = this.pr[this.i], T = this.cfg.t * 1000; q.r = {}; for (const i of this.orden) { const b = this.tabla[i] || (this.tabla[i] = this.cero()), r = this.res[i], ok = !!r && q.o[r.k] === q.a, pt = ok ? 500 + Math.round(500 * Math.max(0, 1 - r.ms / T) / 10) * 10 : 0; q.r[i] = { k: r ? r.k : null, ok, pt, ms: r ? r.ms : T }; r ? ok ? b.ok++ : b.bad++ : b.pass++; b.p += pt; b.ms += q.r[i].ms; }
    this.a("respuesta", 9000, t);
  }
  seguir(t) { if (this.i + 1 >= this.pr.length) return this.a("fin", 0, t); this.i++; this.res = {}; this.a("previa", 2600, t); }
  reloj(t) { if (this.fase !== "pregunta") return false; const on = this.vivos(); if (on.length && on.every(i => this.res[i])) { this.cerrar(t); return true; } return false; }
  vence(t) { if (this.fase === "previa") { this.res = {}; this.a("pregunta", this.cfg.t * 1000, t); } else if (this.fase === "pregunta") this.cerrar(t); else if (this.fase === "respuesta") this.seguir(t); }
  jugada(id, a, x, t, jefe) {
    if (a === "resp") { if (this.fase !== "pregunta") return "tarde"; if (this.res[id]) return "yaresp"; if (!x || x.i !== this.i || ![0, 1, 2, 3].includes(x.k)) return "mal"; this.res[id] = { k: x.k, ms: Math.max(0, Math.min(this.lim, this.lim - (this.hasta - t))) }; return; }
    if (!jefe) return "jefe";
    if (a === "seguir") { if (this.fase !== "respuesta") return "no"; this.seguir(t); return; }
    if (a === "anular") { if (this.fase !== "respuesta") return "no"; const q = this.pr[this.i]; if (q.nul) return "no"; q.nul = true; for (const i in q.r) { const b = this.tabla[i], r = q.r[i]; if (!b) continue; r.k == null ? b.pass-- : r.ok ? b.ok-- : b.bad--; b.p -= r.pt; b.ms -= r.ms; } return; }
    if (a === "terminar") { this.a(this.i || this.fase === "respuesta" ? "fin" : "espera", 0, t); return; }
    return "mal";
  }
  cortar(t) { this.a(this.pr.some(p => p.r) ? "fin" : "espera", 0, t); }
  deCada(i) { const b = this.tabla[i]; return { ya: this.fase === "pregunta" && !!this.res[i], ...(b ? { p: b.p, ok: b.ok, bad: b.bad, pass: b.pass, ms: b.ms } : {}) }; }
  ver(id) {
    const q = this.pr[this.i], f = this.fase; if (!q || !this.enJuego()) return { log: f === "fin" ? this.pr.filter(p => p.r && !p.nul).map(p => ({ t: p.t, a: p.a, v: p.r[id] && p.r[id].k != null ? p.o[p.r[id].k] : null, ok: !!(p.r[id] && p.r[id].ok) })) : [] };
    const b = { i: this.i, n: this.pr.length, c: q.c, d: q.d, img: q.img }; if (f === "previa") return b; b.t = q.t; b.o = q.o; b.mio = this.res[id] ? this.res[id].k : null;
    if (f === "respuesta") { b.a = q.a; b.nul = !!q.nul; b.yoR = q.r[id] || null; b.cu = q.o.map((_, k) => Object.values(q.r).filter(r => r.k === k).length); b.gan = Object.fromEntries(Object.entries(q.r).map(([i, r]) => [i, r.pt])); } return b;
  }
}

// ---------- Poker: cada uno con sus cartas ----------
const FUERA = 30000;
class Poker extends Mesa {
  constructor(c, t) { super(c, t); Object.assign(this, { juego: "poker", min: 3, cfg: { pozo: 10, sb: .1, rounds: 10, t: 0, casa: null }, g: null, pre: null, tj: 0 }); }
  poner(c) {
    if (!c || typeof c !== "object") return; const m = v => typeof v === "number" && v > 0 && v <= 100000 ? PK.r2(v) : 0, p = m(c.pozo) || this.cfg.pozo, s = m(c.sb) || this.cfg.sb; if (s * 2 <= p) { this.cfg.pozo = p; this.cfg.sb = s; }
    if (Number.isInteger(c.rounds) && c.rounds >= 0 && c.rounds <= 500) this.cfg.rounds = c.rounds; this.cfg.t = uno(c.t, [0, 30, 60], this.cfg.t); if (c.casa === null || this.jug[c.casa]) this.cfg.casa = c.casa;
  }
  empezar(x, t) {
    if (this.orden.length > 22) return "muchos"; if (this.cfg.casa && !this.jug[this.cfg.casa]) this.cfg.casa = null; const names = Object.fromEntries(this.orden.map(i => [i, this.jug[i].n]));
    this.g = PK.create({ seating: this.orden, names, casa: this.cfg.casa, sb: this.cfg.sb, pozo: this.cfg.pozo, rounds: this.cfg.rounds }); this.g.virtual = true; this.dar(t);
  }
  listos() { return PK.active(this.g).filter(i => this.g.info[i].stack > 0); }
  dar(t) { // quien no tiene dinero o pidió descanso mira esta ronda y conserva su lugar
    const g = this.g; delete g.res; delete g.auto; delete g.anulada; const pre = JSON.stringify(g), sin = PK.active(g).filter(i => !(g.info[i].stack > 0)); sin.forEach(i => g.info[i].retired = true);
    PK.deal(g, () => azar(1e9) / 1e9); sin.forEach(i => g.info[i].retired = false); this.pre = pre; const R = g.round, i = R.order.indexOf(R.cc); R.cards = BJ.deal([...R.order.slice(i), ...R.order.slice(0, i)]); this.turno(t);
  }
  turno(t) { // deja la mesa en espera de alguien, o programa el siguiente paso
    const g = this.g, R = g.round; this.tj = t; if (!PK.done(g)) return this.a("mano", this.cfg.t * 1000, t); this.a("mano", PK.inHand(g).length < 2 ? 1300 : R.street === 3 ? 1800 : PK.closed(g) ? 2300 : 1500, t);
  }
  vence(t) { const g = this.g, R = g.round; if (this.fase !== "mano") return; if (!PK.done(g)) return this.solo(t); if (PK.inHand(g).length < 2 || R.street === 3) return this.mostrar(t); PK.street(g); this.turno(t); }
  solo(t) { const o = PK.options(this.g); this.g.auto = { id: o.id, k: o.check ? "call" : "fold", n: this.paso }; PK.act(this.g, o.check ? "call" : "fold"); this.turno(t); }
  reloj(t) { const g = this.g; if (this.fase !== "mano" || PK.done(g)) return false; const j = this.jug[g.round.turn]; if (!j || (!j.on && t - Math.max(j.fue, this.tj) > FUERA)) { this.solo(t); return true; } return false; }
  mostrar(t) {
    const g = this.g, R = g.round, live = PK.inHand(g), C = R.cards, picks = [], B = {}; let q; R.order.forEach(i => B[i] = BJ.best([...C.hole[i], ...C.board])); while ((q = PK.resolve(g, picks).ask)) picks.push(BJ.winners(q.elig, C.hole, C.board));
    const W = BJ.winners(live, C.hole, C.board), top = B[W[0]], rest = live.filter(i => !W.includes(i)).map(i => B[i].v).sort(BJ.cmp).at(-1), show = { early: live.length < 2, board: C.board, up: [0, 3, 4, 5][R.street], name: BJ.name(top.v), five: top.cards, tie: rest ? BJ.tiebreak(top.v, rest) : "", hands: {} };
    R.order.forEach(i => { const b = B[i], d = BJ.cmp(b.v, top.v); show.hands[i] = { hole: C.hole[i], five: b.cards, core: BJ.core(b), name: BJ.name(b.v), could: live.includes(i) || d < 0 ? "" : d ? "ganado" : "empatado" }; });
    show.rank = [...R.order].sort((a, b) => W.includes(b) - W.includes(a) || live.includes(b) - live.includes(a) || BJ.cmp(B[b].v, B[a].v)); PK.settle(g, picks); g.res.show = show; this.a("res", 0, t);
  }
  jugada(id, a, x, t, jefe) {
    const g = this.g, R = g && g.round;
    if (a === "apostar") {
      if (this.fase !== "mano" || !R || R.turn !== id) return "noturno"; if (!x || x.n !== R.n || x.s !== R.street) return "tarde"; const o = PK.options(g);
      if (x.k === "raise") { const v = PK.r2(Number(x.to)); if (!o.raise || !(v >= o.min || v === o.max) || v > o.max) return "monto"; PK.act(g, "raise", v); }
      else if (x.k === "call") { if (!o.check && !o.call) return "mal"; PK.act(g, "call"); } else if (x.k === "fold" || x.k === "allin") PK.act(g, x.k); else return "mal"; delete g.auto; this.turno(t); return;
    }
    if (a === "sumar") { if (this.fase !== "res") return "entrerondas"; if (!g.info[id]) return "mal"; PK.join(g, id, g.info[id].name, g.pozo); return; }
    if (a === "descanso") { if (this.fase !== "res") return "entrerondas"; if (!g.info[id]) return "mal"; g.info[id].retired = !!x; return; }
    if (!jefe) return "jefe";
    if (a === "otra") { if (this.fase !== "res") return "no"; if (this.listos().length < 3) return "pocosdinero"; if (g.rounds && g.n >= g.rounds) return "no"; this.dar(t); return; }
    if (a === "mas") { if (this.fase !== "res") return "no"; g.rounds = x ? g.n + 5 : null; return; }
    if (a === "anular") { if (this.fase !== "mano") return "no"; this.anular(); this.a("res", 0, t); return; }
    if (a === "terminar") { if (this.fase === "mano") { if (!JSON.parse(this.pre).n) { this.g = null; this.a("espera", 0, t); return; } return "no"; } if (!g.n) { this.g = null; this.a("espera", 0, t); return; } this.a("fin", 0, t); return; }
    return "mal";
  }
  anular() { this.g = JSON.parse(this.pre); for (const i of Object.keys(this.g.info)) if (!this.jug[i]) this.g.info[i].retired = true; for (const i of this.orden) if (!this.g.info[i]) this.nuevo(i); this.g.anulada = true; }
  cortar(t) { if (this.fase === "mano") this.anular(); if (this.g.n) return this.a("fin", 0, t); this.g = null; this.a("espera", 0, t); } // las apuestas de una ronda a medias se devuelven
  nuevo(id) { PK.join(this.g, id, this.jug[id].n, this.g.pozo); this.g.info[id].added = 0; }
  seFue(id, t) { const g = this.g, f = g && g.info[id], R = g && g.round; if (!f) return; f.retired = true; if (this.fase !== "mano" || !R || !R.p[id] || R.p[id].fold || PK.done(g)) return; if (R.turn === id) PK.act(g, "fold"); else { R.p[id].fold = true; if (PK.done(g)) R.turn = null; else return; } this.turno(t); }
  ver(id) {
    const g = this.g; if (!g || this.fase === "espera") return {}; const { round: R, ...r } = g, o = { g: { ...r, round: null } };
    if (R) { const { cards, ...q } = R; o.g.round = q; o.mesa = cards.board.slice(0, [0, 3, 4, 5][R.street]); o.mano = cards.hole[id] || null; } return o;
  }
}
// ---------- La Burra: una escalera entre todos ----------
class Burra extends Mesa {
  constructor(c, t) { super(c, t); Object.assign(this, { juego: "burra", min: 2, cfg: { t: 0 }, g: null, pts: {}, tj: 0 }); }
  poner(c) { if (!c || typeof c !== "object") return; this.cfg.t = uno(c.t, [0, 20, 40], this.cfg.t); }
  empezar(x, t) { if (this.orden.length > 12) return "muchosb"; this.g = BU.crear(this.orden, this.cfg, azar); this.turno(t); }
  enMesa(i) { return !!(this.g && this.g.man[i] && this.g.man[i].length); }
  // Quien ya se salvó o solo mira puede irse sin interrumpir a nadie; el mínimo se cuenta entre los que tienen cartas
  ajeno(i) { return this.enJuego() && (this.fase !== "juego" || !this.enMesa(i)); }
  alcanza(idos) { return this.fase !== "juego" || BU.vivos(this.g).filter(i => !idos.includes(i)).length >= this.min; }
  turno(t) { this.tj = t; if (this.g.burra !== null) return this.a("final", 1800, t); this.a("juego", this.cfg.t * 1000, t); }
  vence(t) { if (this.fase === "final") { const b = this.g.burra; this.pts[b] = (this.pts[b] || 0) + 1; this.a("fin", 0, t); } else this.solo(t); }
  solo(t) { BU.solo(this.g, this.g.turno, azar); this.turno(t); }
  reloj(t) { if (this.fase !== "juego") return false; const j = this.jug[this.g.turno]; if (!j || !j.on && t - Math.max(j.fue + 15000, this.tj + 1500) > 0) { this.solo(t); return true; } return false; }
  jugada(id, a, x, t, jefe) {
    if (a === "poner" || a === "robar") { if (this.fase !== "juego") return "tarde"; const e = a === "poner" ? typeof x === "string" ? BU.poner(this.g, id, x) : "mal" : BU.robar(this.g, id, azar); if (e) return e; this.turno(t); return; }
    if (!jefe) return "jefe"; if (a === "terminar") { this.a("espera", 0, t); return; } return "mal";
  }
  seFue(id, t) { if (!this.g || this.fase !== "juego") return; const m = this.g.turno === id; BU.salir(this.g, id, azar); if (m) this.turno(t); }
  cortar(t) { this.g = null; this.a("espera", 0, t); }
  deCada(i) { const g = this.g; return { k: g && g.man[i] ? g.man[i].length : null, p: this.pts[i] || 0 }; }
  ver(id) { return this.g && this.fase !== "espera" ? { b: BU.ver(this.g, id) } : {}; }
}
// Juegos de motores.js: esta clase pone la sala, el reloj y los turnos; el motor pone las reglas
const motor = k => { const M = MO[k]; return class extends Mesa {
  constructor(c, t) { super(c, t); Object.assign(this, { juego: k, min: M.min, cfg: { t: 0, ...M.cfg }, g: null, pts: {}, cola: [], per: {}, vis: {}, tj: 0, ck: null, casi: null }); this.tr = []; }
  datos() { const { tr, cif, ...o } = this; if (o.g && o.g.hj) o.g = { ...o.g, hj: {}, bo: {} }; return o; } // los dibujos se copian aparte, uno por uno
  static de(o, t, hueco) { const s = super.de(o, t, hueco); if (k === "misterio" && s.g && s.g.tb !== 3) { s.g = null; s.pausa = false; s.a("espera", 0, t); } return s; } // partida del tablero anterior: vuelve a la sala de espera
  poner(c) { if (!c || typeof c !== "object") return; this.cfg.t = uno(c.t, [0, 20, 40, 60, 90], this.cfg.t); for (const q in M.ops) this.cfg[q] = uno(c[q], M.ops[q], this.cfg[q]); }
  // Si hay más gente que lugares, los demás miran y entran en la siguiente: sale quien perdió
  empezar(x, t) { if (M.conMazo && !M.mazoOk(x)) return "mazo"; this.cola = [...this.cola.filter(i => this.jug[i]), ...this.orden.filter(i => !this.cola.includes(i))]; const mx = M.cupo ? M.cupo(this.orden.length) : M.max, s = this.cola.slice(0, mx); this.g = M.crear(this.orden.length > mx ? mx === 2 && this.ronda ? [...s].reverse() : s : this.orden.filter(i => s.includes(i)), { ...this.cfg, per: this.per, vis: this.vis }, azar, x); if (M.max === 2 && this.ronda % 2 && this.orden.length === 2) this.g = M.crear([...this.orden].reverse(), this.cfg, azar); this.tr = []; this.ck = null; this.turno(t); }
  ajeno(i) { return this.enJuego() && (this.fase !== "juego" || !this.g || !M.vivos(this.g).includes(i)); }
  // En el misterio, quien acusó mal ya no juega pero sigue en la mesa mostrando cartas: basta con que quede alguien que pueda resolverlo
  alcanza(idos) { if (this.fase !== "juego") return true; const q = l => l.filter(i => !idos.includes(i)).length, v = q(M.vivos(this.g)); return k === "misterio" ? v > 0 && q(this.g.orden) >= M.min : v >= M.min; }
  turno(t) { const g = this.g; this.tj = t; if (g.fin) { this.ck = null; return this.a("final", k === "misterio" ? 1500 : M.despide || 2800, t); } const c = M.clave(g); if (c === this.ck) return; if (k === "pinta" && g.fase === "elige") this.tr = []; this.ck = c; this.a("juego", M.auto(g) || (M.quien(g).length ? this.cfg.t * 1000 || (M.tope ? M.tope(g) : 0) : 0), t); }
  vence(t) {
    if (this.fase === "final") { const w = this.g.fin.g; w.forEach(i => this.pts[i] = (this.pts[i] || 0) + 1); const j = this.g.orden, lib = i => !j.includes(i) && !w.includes(i); this.cola = [...w, ...this.cola.filter(lib), ...this.orden.filter(i => !this.cola.includes(i) && lib(i)), ...j.filter(i => !w.includes(i))]; return this.a("fin", 0, t); }
    if (M.auto(this.g)) M.tic(this.g, azar); else for (const i of M.quien(this.g)) M.solo(this.g, i, azar); this.ck = null; this.turno(t);
  }
  reloj(t) { if (this.fase !== "juego") return false; const L = M.quien(this.g).filter(i => { const j = this.jug[i]; return !j || !j.on && t - Math.max(j.fue + 15000, this.tj + 1500) > 0; }); if (!L.length) return false; M.solo(this.g, L[0], azar); this.turno(t); return true; }
  jugada(id, a, x, t, jefe) {
    if (a === "per") { if (this.enJuego()) return "empezada"; if (!Number.isInteger(x) || x < 0 || x > 5) return "mal"; if (this.orden.some(i => i !== id && this.per[i] === x)) return "pertomado"; this.per[id] = x; return; }
    if (a === "j") { if (this.fase !== "juego") return "tarde"; if (!x || typeof x !== "object") return "mal"; if (!this.g.orden.includes(id)) return "miras"; if (x.a === "seguir" && !jefe) return "jefe"; const e = M.mover(this.g, id, x, azar, this.hasta ? Math.max(0, this.lim - Math.max(0, this.hasta - t)) : 0); if (e && e !== "casi") return e; this.casi = e ? { id, n: this.g.ev.n } : null; this.turno(t); return; }
    if (!jefe) return "jefe"; if (a === "terminar") { this.g = null; this.a("espera", 0, t); return; } return "mal";
  }
  salir(id, t) { super.salir(id, t); delete this.per[id]; }
  seFue(id, t) { if (!this.g || this.fase !== "juego" || !this.g.orden.includes(id)) return; M.salir(this.g, id, azar); if (!M.largo || !M.largo(this.g)) this.ck = null; this.turno(t); }
  cortar(t) { this.g = null; this.a("espera", 0, t); }
  deCada(i) { return { p: this.pts[i] || 0, m: this.g && this.g.orden.includes(i) ? 1 : 0 }; }
  // Dibujo en vivo: los trazos viajan aparte para no repetir todo en cada cambio
  trazo(id, s) { const g = this.g; if (k === "tele") { if (this.fase === "juego" && !this.pausa && g && Array.isArray(s) && s[0] === g.paso) M.borra(g, id, s[1]); return null; } if (k !== "pinta" || this.fase !== "juego" || this.pausa || !g || g.fase !== "dibuja" || g.turno !== id || this.tr.length > 1600) return null; if (s === "borra") { this.tr = []; return s; } if (s === "atras") { let i = this.tr.length - 1; while (i > 0 && this.tr[i][0] !== 1) i--; this.tr = this.tr.slice(0, Math.max(0, i)); return s; } if (!Array.isArray(s) || s.length < 5 || s.length > 404 || !s.every(n => Number.isInteger(n) && n >= -50 && n <= 1100)) return null; this.tr.push(s); return s; }
  ver(id) { return this.g && this.fase !== "espera" ? { b: M.ver(this.g, id), libre: this.ajeno(id), nt: this.tr.length, casi: this.casi && this.casi.id === id ? this.casi.n : 0 } : { per: this.per }; }
}; };
const NUEVOS = Object.fromEntries(["locos", "pesca", "casino", "dados", "cuatro", "damas", "ajedrez", "reversi", "backgammon", "naval", "ludo", "bj", "pinta", "misterio", "escalera", "seis", "popular", "sudoku", "sopa", "cajas", "agua", "minas", "fusion", "simon", "muros", "verdades", "tutti", "hanoi", "desliza", "nono", "atasco", "conecta", "tubos"].map(k => [k, motor(k)]));
NUEVOS.tele = class extends motor("tele") {
  hojas(id) { return this.g ? MO.tele.hojas(this.g, id) : []; } // los dibujos que esta persona puede ver ahora
  faltanHojas() { return this.g ? this.g.cad.flatMap(c => c.l.filter(q => q.h && !this.g.hj[q.h]).map(q => q.h)) : []; } // los que se perdieron con el reinicio
};
module.exports = { JUEGOS: { ...NUEVOS, burra: Burra, bingo: Sala, probable: Probable, impostor: Impostor, trivia: Trivia, poker: Poker }, llano };

// Una sala, sin red ni relojes propios: recibe acciones y la hora, y devuelve lo que ve cada jugador.
// El servidor es quien manda. "Administrador" es solo un permiso que pasa a otro si esa persona se va.
const crypto = require("crypto");
const CONSULTA = 30000, AUSENTE = 60000, AGUANTA = 120000; // votar si siguen, cuándo alguien sin señal cuenta como ido, y cuánto se le espera si sin él no alcanzan
const MAX = 30, ESPERA_ADM = 20000, DESCANSO = 90000, PREMIO = 9000, PREMIOS = ["linea", "esquinas", "lleno"];
const lineas = n => { const a = [...Array(n).keys()], L = []; for (const i of a) L.push(a.map(j => i * n + j), a.map(j => j * n + i)); L.push(a.map(i => i * n + i), a.map(i => i * n + n - 1 - i)); return L; };
const LIN = { 3: lineas(3), 4: lineas(4) };
const metas = (n, p) => p === "linea" ? LIN[n] : p === "esquinas" ? [[0, n - 1, n * n - n, n * n - 1]] : [[...Array(n * n).keys()]];
const azar = k => crypto.randomInt(k);
const mezcla = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nombre = x => String(x ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 14);

class Sala {
  constructor(cod, ahora) { Object.assign(this, { juego: "bingo", min: 2, ido: {}, sin: {}, consulta: null, faltan: null, cierre: null, cod, v: 1, fase: "espera", adm: null, jug: {}, orden: [], cfg: { n: 4, prz: ["linea", "lleno"], auto: 8, sola: false }, mazo: [], ord: [], i: 0, p: 0, gan: [], sig: 0, hasta: 0, pausa: false, ronda: 0, toco: ahora }); }
  // Revive una sala desde su copia. Si pasó más de minuto y medio, espera en pausa a que alguien la reanude.
  static de(o, ahora, hueco) { const s = new this(o.cod, ahora); Object.assign(s, o, { toco: ahora }); for (const j of Object.values(s.jug)) { j.on = false; j.fue = ahora; } if (s.consulta) s.consulta.hasta = ahora + CONSULTA; if (s.faltan) s.faltan.hasta = ahora + AGUANTA; if (hueco > DESCANSO && s.enJuego()) s.pausa = true; return s; }
  enJuego() { return this.fase === "juego" || this.fase === "premio"; }
  avance() { return this.ronda * 1e6 + this.p * 1e4 + this.i * 100 + this.gan.length; }
  respiro(hasta) { this.sig = this.hasta = hasta; }
  datos() { return { ...this }; }
  vivos() { return this.orden.filter(i => this.jug[i].on); }
  // ---------- entrar y salir ----------
  entrar(nom, color, ahora) {
    if (this.orden.length >= MAX) return { e: "llena" };
    let n = nombre(nom) || "Jugador", k = 2; const b = n; while (this.orden.some(i => this.jug[i].n.toLowerCase() === n.toLowerCase())) n = `${b.slice(0, 11)} ${k++}`;
    const id = crypto.randomBytes(4).toString("hex"), tok = crypto.randomBytes(16).toString("hex");
    const us = this.orden.map(i => this.jug[i].c), pd = Math.abs(color | 0) % 8, c = us.includes(pd) ? [0, 1, 2, 3, 4, 5, 6, 7].find(q => !us.includes(q)) ?? pd : pd;
    this.jug[id] = { n, c, tok, on: true, fue: 0, nc: 1, car: [] }; this.orden.push(id); if (!this.adm) this.adm = id;
    if (this.fase !== "espera" && this.fase !== "fin") this.repartir(id);
    this.v++; this.toco = ahora; return { id, tok };
  }
  volver(id, tok, ahora) {
    const j = this.jug[id]; if (!j || typeof tok !== "string" || tok.length !== j.tok.length || !crypto.timingSafeEqual(Buffer.from(tok), Buffer.from(j.tok))) return false;
    if (!this.vivos().length) { // vuelve el primero tras irse todos: un respiro, o pausa si fue un descanso largo
      const largo = Math.min(...this.orden.map(i => ahora - this.jug[i].fue)) > DESCANSO; this.respiro(Math.max(this.sig || this.hasta, ahora + 4000)); if (largo && this.enJuego()) this.pausa = true;
    }
    j.on = true; j.fue = 0; if (!this.adm || !this.jug[this.adm]) this.adm = id; this.v++; this.toco = ahora; return true;
  }
  cayo(id, ahora) { const j = this.jug[id]; if (!j || !j.on) return; j.on = false; j.fue = ahora; this.v++; }
  salir(id) { if (!this.jug[id]) return; const { n, c } = this.jug[id]; this.ido[id] = { n, c }; delete this.jug[id]; this.orden = this.orden.filter(i => i !== id); if (this.adm === id) this.adm = this.vivos()[0] || this.orden[0] || null; this.v++; }
  // ---------- cuando alguien se va ----------
  // Si aún alcanzan, los que quedan votan si siguen (el empate es no). Si no alcanzan, la partida termina.
  irse(id, t, echado) {
    const j = this.jug[id]; if (!j) return; const q = { id, n: j.n, c: j.c, m: "salio" };
    if (this.ajeno(id)) { this.salir(id, t); if (this.consulta) delete this.consulta.v[id]; if (this.enJuego() && this.orden.length && this.orden.length < this.min) this.cerrarPor("minimo", [q], t); return; }
    if (this.enJuego() && !this.alcanza([id])) { Sala.prototype.salir.call(this, id); if (this.orden.length) this.cerrarPor("minimo", [...(this.consulta ? this.consulta.q : []), q], t); return; }
    this.salir(id, t); delete this.sin[id]; if (this.consulta) { delete this.consulta.v[id]; this.consulta.q = this.consulta.q.filter(x => x.id !== id); }
    if (!this.enJuego()) { this.consulta = this.faltan = null; return; } if (!echado) this.consultar([q], t); else if (this.consulta && !this.consulta.q.length) { this.consulta = null; this.descongela(t); }
  }
  ajeno() { return false; } // alguien cuya salida no afecta la partida
  alcanza(idos) { return this.orden.length - idos.length >= this.min; }
  consultar(q, t) { if (!this.consulta) { if (!this.faltan) this.congela(t); this.faltan = null; this.consulta = { q: [] }; } const c = this.consulta; c.q = [...c.q.filter(x => !q.some(y => y.id === x.id)), ...q]; c.v = {}; c.hasta = t + CONSULTA; this.v++; }
  decidir(t) { const c = this.consulta, V = Object.entries(c.v).filter(([i]) => this.jug[i]).map(e => e[1]), si = V.filter(Boolean).length, no = V.length - si; if (si > no) { c.q.forEach(x => { if (this.jug[x.id]) this.sin[x.id] = 1; }); this.consulta = null; this.descongela(t); this.v++; } else this.cerrarPor("votos", c.q, t, { si, no }); }
  cerrarPor(m, q, t, mas = {}) { this.cierre = { k: (this.cierre ? this.cierre.k : 0) + 1, m, q: q.map(x => ({ n: x.n, m: x.m })), min: this.min, ...mas }; this.consulta = this.faltan = null; this.sin = {}; this.pausa = false; this.cortar(t); this.v++; }
  cortar() { this.fase = this.gan.length ? "fin" : "espera"; }
  congela() {}
  descongela(t) { if (!this.pausa) this.sig = this.hasta = t + 3500; }
  regresa(id, tok, t) {
    if (!this.vivos().length) for (const i of this.orden) this.jug[i].fue = Math.max(this.jug[i].fue, t); // volvieron de un descanso: a los demás se les da tiempo
    if (!this.volver(id, tok, t)) return false; delete this.sin[id]; const c = this.consulta;
    if (c) { c.hasta = Math.max(c.hasta, t + 10000); const n = c.q.length; c.q = c.q.filter(x => x.id !== id); if (n && !c.q.length) { this.consulta = null; this.descongela(t); } } if (this.faltan) this.faltan.hasta = Math.max(this.faltan.hasta, t + 10000); return true;
  }
  hacer(id, a, x, t) {
    if (!this.jug[id]) return "fuera"; const jefe = id === this.adm;
    if (a === "seguimos") { if (!this.consulta) return "tarde"; this.consulta.v[id] = !!x; this.toco = t; this.v++; return; }
    if (a === "noespero") { if (!jefe) return "jefe"; if (!this.faltan) return "no"; this.cerrarPor("minimo", this.faltan.q, t); return; }
    if (a === "sacar") { if (!jefe || x === id) return "jefe"; if (!this.jug[x]) return "mal"; this.irse(x, t, true); this.v++; return; }
    if ((this.consulta || this.faltan) && a !== "ceder") return "consulta"; return this.accion(id, a, x, t);
  }
  mando(t) { const a = this.jug[this.adm], on = this.vivos(); if (a && !a.on && t - a.fue > ESPERA_ADM && on.length) { this.adm = on[0]; this.v++; } }
  latido(t) {
    const v = this.v, on = this.vivos(); if (!on.length) return false; this.mando(t);
    if (this.enJuego() && !this.pausa) {
      const ido = this.orden.filter(i => !this.jug[i].on && !this.ajeno(i) && t - this.jug[i].fue > AUSENTE), q = l => l.map(i => ({ id: i, n: this.jug[i].n, c: this.jug[i].c, m: "ausente" }));
      if (ido.length && !this.alcanza(ido)) { // solo se espera a alguien si de verdad falta alguien
        if (!this.faltan) { if (!this.consulta) this.congela(t); this.consulta = null; this.faltan = { q: q(ido), hasta: t + AGUANTA }; this.v++; } }
      else { if (this.faltan) { this.faltan = null; this.descongela(t); this.v++; } const nue = ido.filter(i => !this.sin[i] && !(this.consulta && this.consulta.q.some(x => x.id === i))); if (nue.length) this.consultar(q(nue), t); }
    }
    if (this.consulta) { if (t >= this.consulta.hasta || on.every(i => i in this.consulta.v)) this.decidir(t); }
    else if (this.faltan) { if (t >= this.faltan.hasta) this.cerrarPor("minimo", this.faltan.q, t); }
    else this.tic(t);
    return this.v !== v;
  }
  extra(id, t) {
    const c = this.consulta, f = this.faltan; return { min: this.min, cierre: this.cierre, consulta: c && { q: c.q, lim: CONSULTA, resta: Math.max(0, c.hasta - t), mio: id in c.v ? c.v[id] : null, n: Object.keys(c.v).length, de: this.vivos().length }, faltan: f && { q: f.q, lim: AGUANTA, resta: Math.max(0, f.hasta - t) } };
  }
  // ---------- juego ----------
  repartir(id) { const j = this.jug[id], n2 = this.cfg.n ** 2; j.car = Array.from({ length: j.nc }, () => ({ id: `${this.ronda}-${azar(1e6)}`, k: mezcla([...Array(this.mazo.length).keys()]).slice(0, n2) })); }
  poner(cfg) {
    const c = this.cfg; if (!cfg || typeof cfg !== "object") return;
    if ([3, 4].includes(cfg.n)) c.n = cfg.n; if ([0, 5, 8, 12].includes(cfg.auto)) c.auto = cfg.auto; if (typeof cfg.sola === "boolean") c.sola = cfg.sola;
    if (Array.isArray(cfg.prz)) { const p = PREMIOS.filter(x => cfg.prz.includes(x)); if (p.length) c.prz = p; }
  }
  falta(id) { // casillas que le faltan para el premio actual
    const s = new Set(this.ord.slice(0, this.i)), M = metas(this.cfg.n, this.cfg.prz[this.p]); let m = 99;
    for (const c of this.jug[id].car) for (const l of M) m = Math.min(m, l.filter(x => !s.has(c.k[x])).length); return m;
  }
  ganar(ids, ahora) { for (const id of ids) if (!this.gan.some(g => g.id === id && g.p === this.p)) this.gan.push({ id, n: this.jug[id].n, c: this.jug[id].c, p: this.p, i: this.i }); if (this.fase !== "premio") { this.fase = "premio"; this.hasta = ahora + PREMIO; } }
  sacar(ahora) {
    if (this.i >= this.ord.length) { this.fase = "fin"; return; }
    this.i++; this.sig = ahora + this.cfg.auto * 1000;
    if (this.cfg.sola) { const g = this.orden.filter(i => this.jug[i].car.length && this.falta(i) === 0); if (g.length) this.ganar(g, ahora); }
  }
  seguir(ahora) { if (this.p + 1 >= this.cfg.prz.length) this.fase = "fin"; else { this.p++; this.fase = "juego"; this.sig = ahora + Math.max(3000, this.cfg.auto * 1000 / 2); if (this.cfg.sola) { const g = this.orden.filter(i => this.jug[i].car.length && this.falta(i) === 0); if (g.length) this.ganar(g, ahora); } } }
  accion(id, a, x, ahora) {
    const j = this.jug[id], jefe = id === this.adm; if (!j) return "fuera"; this.toco = ahora; const v0 = this.v; this.v++;
    const no = m => { this.v = v0; return m; };
    switch (a) {
      case "cartones": if (!["espera", "fin"].includes(this.fase)) return no("empezada"); if (![0, 1, 2, 3, 4].includes(x)) return no("mal"); j.nc = x; return;
      case "ajustes": if (!jefe) return no("jefe"); if (!["espera", "fin"].includes(this.fase)) return no("empezada"); this.poner(x); return;
      case "empezar": {
        if (!jefe) return no("jefe"); if (!["espera", "fin"].includes(this.fase)) return no("empezada");
        const q = this.cfg.n === 3 ? 36 : 54; if (!Array.isArray(x) || x.length !== q || new Set(x).size !== q || !x.every(s => typeof s === "string" && /^[a-z0-9-]{1,40}$/.test(s))) return no("mazo");
        if (this.orden.length < this.min) return no("pocos"); if (!this.orden.some(i => this.jug[i].nc)) return no("sincartones");
        this.mazo = x; this.ord = mezcla([...Array(q).keys()]); this.i = 0; this.p = 0; this.gan = []; this.ronda++; this.pausa = false; this.orden.forEach(i => this.repartir(i)); this.fase = "juego"; this.sig = ahora + 5000; return;
      }
      case "siguiente": if (!jefe) return no("jefe"); if (this.fase !== "juego" || this.pausa) return no("no"); this.sacar(ahora); return;
      case "pausa": if (!jefe) return no("jefe"); if (!["juego", "premio"].includes(this.fase)) return no("no"); this.pausa = !!x; if (!x) this.sig = this.hasta = ahora + 2500; return;
      case "seguir": if (!jefe) return no("jefe"); if (this.fase !== "premio") return no("no"); this.pausa = false; this.seguir(ahora); return;
      case "bingo": if (!["juego", "premio"].includes(this.fase)) return no("no"); if (!j.car.length || this.falta(id) !== 0) return no("todavia"); if (this.gan.some(g => g.id === id && g.p === this.p)) return no("ya"); this.ganar([id], ahora); return;
      case "ceder": if (!jefe) return no("jefe"); if (!this.jug[x]) return no("mal"); this.adm = x; return;
      case "sacar": if (!jefe || x === id) return no("jefe"); if (!this.jug[x]) return no("mal"); this.salir(x); return;
    }
    return no("mal");
  }
  // Lo llama el servidor cada fracción de segundo. Devuelve true si algo cambió.
  tic(ahora) {
    const v = this.v, on = this.vivos(), a = this.jug[this.adm];
    if (a && !a.on && ahora - a.fue > ESPERA_ADM && on.length) { this.adm = on[0]; this.v++; }
    if (on.length) {
      if (this.fase === "juego" && !this.pausa && (this.cfg.auto || !this.i) && ahora >= this.sig) { this.sacar(ahora); this.v++; }
      else if (this.fase === "premio" && !this.pausa && ahora >= this.hasta) { this.seguir(ahora); this.v++; }
    }
    return this.v !== v;
  }
  // Lo que ve cada uno: nunca lo que falta salir ni los cartones de otros
  vista(id, ahora) {
    const m = k => this.mazo[k], j = this.jug[id], jg = this.fase === "juego" || this.fase === "premio";
    return { juego: "bingo", sala: this.cod, v: this.v, fase: this.fase, ronda: this.ronda, yo: id, adm: this.adm, cfg: this.cfg, tot: this.ord.length, sal: this.ord.slice(0, this.i).map(m), p: this.p, pausa: this.pausa, gan: this.gan,
      resta: this.fase === "juego" ? Math.max(0, this.sig - ahora) : this.fase === "premio" ? Math.max(0, this.hasta - ahora) : 0, nc: j.nc, car: j.car.map(c => ({ id: c.id, k: c.k.map(m) })), falta: jg && j.car.length ? this.falta(id) : null,
      jug: this.orden.map(i => { const q = this.jug[i]; return { id: i, n: q.n, c: q.c, on: q.on, nc: q.nc, f: jg && q.car.length ? this.falta(i) : null }; }) };
  }
}
module.exports = { Sala, nombre, azar, mezcla, ESPERA_ADM };

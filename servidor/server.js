// Servidor de salas de Te Toca: junta celulares por WebSocket. No guarda nada en disco.
const http = require("http"), crypto = require("crypto"), zlib = require("zlib"), { WebSocketServer } = require("ws"), { JUEGOS } = require("./juegos"), REA = require("./reacciones");
const PUERTO = process.env.PORT || 8787, LETRAS = "BCDFGHJKLMNPQRSTVWXZ", TOPE = 400, PIDE = { hanoi: 19, desliza: 20, nono: 19, atasco: 19, conecta: 19, tubos: 19, muros: 18, verdades: 18, tutti: 18, cajas: 17, agua: 17, minas: 17, fusion: 17, simon: 17, backgammon: 16, casino: 15, pesca: 14, reversi: 13, locos: 12, misterio: 4, escalera: 6, seis: 5, popular: 7, tele: 9, sudoku: 10, sopa: 11 }; // PIDE: versión mínima del celular para cada juego
if (!process.env.SECRETO) console.warn("Falta SECRETO: las partidas no sobrevivirán a un reinicio");
const LLAVE = crypto.createHash("sha256").update(process.env.SECRETO || crypto.randomBytes(32)).digest();
const salas = new Map(), socks = new Map(); // código -> sala, código -> Map(id -> ws)

// Copia cifrada (AES-256-GCM) que guarda cada celular: solo este servidor puede leerla o modificarla
const cifrar = o => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", LLAVE, iv), d = Buffer.concat([c.update(zlib.deflateRawSync(JSON.stringify(o))), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString("base64"); };
const abrir = s => { try { const b = Buffer.from(s, "base64"), d = crypto.createDecipheriv("aes-256-gcm", LLAVE, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); const o = JSON.parse(zlib.inflateRawSync(Buffer.concat([d.update(b.subarray(28)), d.final()]), { maxOutputLength: 1e6 })); return Date.now() - o.hora < 12 * 3600e3 ? o : null; } catch { return null; } };

const manda = (ws, o) => { if (ws.readyState === 1) ws.send(typeof o === "string" ? o : JSON.stringify(o)); };
function avisar(s, jugo) { const m = socks.get(s.cod); if (!m || !m.size) return; const t = Date.now(); REA.anota(s, t, jugo); const tq = REA.vista(s, t), k = cifrar({ hora: t, s: s.datos() }); if (s.hojas) hojas(s, m, t); for (const [id, ws] of m) if (s.jug[id]) manda(ws, { t: "v", d: { ...s.vista(id, t), ...s.extra(id, t), tq }, k }); }
// Los dibujos de Teléfono malogrado pesan: a cada celular le llegan una sola vez y solo cuando le toca verlos (hj), y todos guardan una copia cifrada de cada uno (hc)
function hojas(s, m, t) {
  const g = s.g; if (!g || !g.hj) return; const r = `${s.cod}/${s.ronda}`; for (const [id, ws] of m) { if (!s.jug[id]) continue; if (ws.hr !== r) { ws.hr = r; ws.hv = new Set(); ws.hc = new Set(); }
    const l = {}; for (const h of s.hojas(id)) if (g.hj[h] && !ws.hv.has(h)) { ws.hv.add(h); l[h] = g.hj[h]; } if (Object.keys(l).length) manda(ws, { t: "hj", r, l });
    for (const h in g.hj) if (!ws.hc.has(h)) { ws.hc.add(h); const c = s.cif = s.cif && s.cif.r === r ? s.cif : { r, k: {} }; manda(ws, { t: "hc", r, h, k: c.k[h] = c.k[h] || cifrar({ hora: t, hoja: h, r, v: g.hj[h] }) }); } }
}
// Después de un reinicio faltan los dibujos: se los pide a quien vuelve
const pideHojas = (ws, s) => { if (!s.hojas) return; const l = s.faltanHojas(); if (l.length) manda(ws, { t: "hp", r: `${s.cod}/${s.ronda}`, l }); };
const yaTiene = (ws, m) => { if (typeof m.hr !== "string" || m.hr.length > 20) return; const q = l => new Set(Array.isArray(l) ? l.slice(0, 200).filter(h => typeof h === "string" && h.length < 8) : []); ws.hr = m.hr; ws.hc = q(m.hc); ws.hv = q(m.hv); };
// Tras un reinicio, la primera copia válida revive la sala. Si después llega otra donde la partida avanzó más, se usa esa.
function revivir(cod, s, o, t) {
  if (!o || o.s.cod !== cod) return s; const J = JUEGOS[o.s.juego || "bingo"]; if (!J) return s;
  const n = J.de(o.s, t, t - o.hora); if (s && n.avance() <= s.avance()) { if (o.s.v > s.vr) for (const i of o.s.orden) if (!s.jug[i]) { s.jug[i] = { ...o.s.jug[i], on: false, fue: t }; s.orden.push(i); } return s; }
  n.revivida = true; n.vr = o.s.v; n.respiro(t + 6000);
  if (s) { for (const i of s.vivos()) if (n.jug[i]) n.jug[i].on = true; if (n.jug[s.adm]) n.adm = s.adm; n.pausa = s.pausa; n.v = Math.max(n.v, s.v) + 1; }
  salas.set(cod, n); if (!socks.has(cod)) socks.set(cod, new Map()); for (const [i, w] of socks.get(cod)) n.jug[i] ? w.sala = n : w.close(4001);
  return n;
}
const dibujo = (ws, s) => { if (s.tr && s.tr.length) manda(ws, { t: "tr0", k: s.g.k, l: s.tr }); };
const nuevoCod = () => { let c; do c = Array.from({ length: 4 }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join(""); while (salas.has(c) || /WTF|FCK|SXS|PT[A-Z]?$|^PT|CLT|MRD|VRG|PND|KK|NZ|SS/.test(c)); return c; };
function unir(ws, s, id) { const m = socks.get(s.cod), v = m.get(id); m.set(id, ws); ws.sala = s; ws.id = id; if (v && v !== ws) { v.sala = null; manda(v, { t: "otro" }); v.close(4000); } }

const web = http.createServer((q, r) => { r.setHeader("Access-Control-Allow-Origin", "*"); r.setHeader("Cache-Control", "no-store"); if (q.url === "/salud" || q.url === "/") { r.setHeader("Content-Type", "application/json"); return r.end('{"ok":true}'); } r.statusCode = 404; r.end(); });
const wss = new WebSocketServer({ server: web, path: "/ws", maxPayload: 96 * 1024 });
wss.on("connection", ws => {
  ws.vivo = true; ws.cupo = 40; ws.on("pong", () => ws.vivo = true); ws.on("error", () => {});
  ws.on("message", raw => {
    ws.vivo = true; if (--ws.cupo < 0) return ws.close(4008); let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== "object") return; const t = Date.now();
    if (m.t === "p") return manda(ws, '{"t":"p"}');
    if (m.t === "crear") {
      if (ws.sala) return; if (salas.size >= TOPE) return manda(ws, { t: "e", e: "lleno" });
      const J = Object.hasOwn(JUEGOS, m.juego || "bingo") && JUEGOS[m.juego || "bingo"]; if (!J || !(m.ver >= (PIDE[m.juego] || 0))) return manda(ws, { t: "e", e: "version" }); const s = new J(nuevoCod(), t); s.poner(m.cfg); salas.set(s.cod, s); socks.set(s.cod, new Map()); const r = s.entrar(m.n, m.c, t); unir(ws, s, r.id); manda(ws, { t: "yo", sala: s.cod, id: r.id, tok: r.tok }); return avisar(s);
    }
    if (m.t === "entrar") {
      if (ws.sala) return; const cod = String(m.sala || "").toUpperCase(); let s = salas.get(cod);
      if (typeof m.k === "string" && (!s || s.revivida)) s = revivir(cod, s, abrir(m.k), t);
      if (!s) return manda(ws, { t: "e", e: "nosala" }); if (s.juego !== "bingo" && !(m.ver >= (PIDE[s.juego] || 2))) return manda(ws, { t: "e", e: "version" });
      if (m.id && s.regresa(m.id, m.tok, t)) { unir(ws, s, m.id); yaTiene(ws, m); manda(ws, { t: "yo", sala: cod, id: m.id, tok: m.tok }); pideHojas(ws, s); avisar(s); return dibujo(ws, s); }
      if (m.id && !m.n) return manda(ws, { t: "e", e: "fuera" });
      const r = s.entrar(m.n, m.c, t); if (r.e) return manda(ws, { t: "e", e: r.e }); unir(ws, s, r.id); manda(ws, { t: "yo", sala: cod, id: r.id, tok: r.tok }); avisar(s); return dibujo(ws, s);
    }
    const s = ws.sala; if (!s) return;
    if (m.t === "salir") { socks.get(s.cod).delete(ws.id); s.irse(ws.id, t); ws.sala = null; manda(ws, { t: "adios" }); return s.orden.length ? avisar(s) : cerrar(s); }
    if (m.t === "tr") { const q = s.trazo && s.trazo(ws.id, m.s); if (q) { const o = JSON.stringify({ t: "tr", k: s.g.k, s: q }); for (const [i, w] of socks.get(s.cod)) if (i !== ws.id) manda(w, o); } return; }
    if (m.t === "re") { const q = REA.pasa(s, ws.id, m, t); if (q) { const o = JSON.stringify(q); for (const [i, w] of socks.get(s.cod)) if (i !== ws.id) manda(w, o); } return; }
    if (m.t === "hc") { if (!s.hojas || !Array.isArray(m.l)) return; const r = `${s.cod}/${s.ronda}`, f = new Set(s.faltanHojas()); let n = 0; for (const q of m.l.slice(0, 80)) { if (!Array.isArray(q) || !f.has(q[0]) || typeof q[1] !== "string") continue; const o = abrir(q[1]); if (o && o.r === r && o.hoja === q[0] && typeof o.v === "string") { s.g.hj[q[0]] = o.v; n++; } } if (n) hojas(s, socks.get(s.cod), t); return; }
    if (m.t === "a") { const e = s.hacer(ws.id, m.a, m.x, t); if (e) return manda(ws, { t: "no", a: m.a, e }); if (s.revivida && m.a !== "bingo") s.revivida = false; if (m.a === "sacar") { const w = socks.get(s.cod).get(m.x); if (w) { socks.get(s.cod).delete(m.x); w.sala = null; manda(w, { t: "e", e: "fuera" }); } } avisar(s, ws.id); }
  });
  ws.on("close", () => { const s = ws.sala; if (!s) return; const k = socks.get(s.cod); if (!k || k.get(ws.id) !== ws) return; k.delete(ws.id); s.cayo(ws.id, Date.now()); avisar(s); });
});
function cerrar(s) { salas.delete(s.cod); socks.delete(s.cod); }
setInterval(() => { const t = Date.now(); for (const s of salas.values()) { if (s.latido(t)) { if (s.revivida && s.v > s.vr + 6) s.revivida = false; avisar(s); } if (!s.vivos().length && t - s.toco > 45 * 60e3) cerrar(s); } }, 200);
setInterval(() => { for (const w of wss.clients) w.cupo = Math.min(40, w.cupo + 10); }, 1000);
setInterval(() => { for (const w of wss.clients) { if (!w.vivo) { w.terminate(); continue; } w.vivo = false; w.ping(); } }, 12000);
web.listen(PUERTO, () => console.log("Salas de Te Toca en el puerto " + PUERTO));

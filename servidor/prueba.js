// Prueba del servidor: partidas enteras, creador que se va, reinicio a media partida y trampas
const { spawn } = require("child_process"), WebSocket = require("ws"), A = require("assert"), P = 8790, esp = ms => new Promise(r => setTimeout(r, ms));
let sv; const prende = async () => { sv = spawn("node", [__dirname + "/server.js"], { env: { ...process.env, PORT: P, SECRETO: "prueba" }, stdio: "inherit" }); await esp(500); };
const cli = () => new Promise((ok, no) => { const w = new WebSocket(`ws://localhost:${P}/ws`), c = { w, msgs: [], d: null, k: null, yo: null, env: o => w.send(JSON.stringify({ ver: 14, ...o })), a: (a, x) => c.env({ t: "a", a, x }), hasta: async (f, ms = 9000) => { const t = Date.now(); while (!f(c)) { if (Date.now() - t > ms) throw Error("espera: " + f + " " + JSON.stringify(c.d && { f: c.d.fase, i: c.d.sal.length }) + JSON.stringify(c.msgs.slice(-3)).slice(0, 300)); await esp(15); } return c; } }; w.on("message", r => { const m = JSON.parse(r); if (m.t === "v") { c.d = m.d; c.k = m.k; } else if (m.t === "yo") c.yo = m; else c.msgs.push(m); }); w.on("open", () => ok(c)); w.on("error", no); });
const mazo = q => Array.from({ length: q }, (_, i) => "dibujo-" + i), L = n => { const a = [...Array(n).keys()]; return [...a.map(i => a.map(j => i * n + j)), ...a.map(i => a.map(j => j * n + i)), a.map(i => i * n + i), a.map(i => i * n + n - 1 - i)]; };
const tiene = (d, p) => { const s = new Set(d.sal), n = d.cfg.n, M = p === "linea" ? L(n) : [[...Array(n * n).keys()]]; return d.car.some(c => M.some(l => l.every(i => s.has(c.k[i])))); };
(async () => {
  await prende(); const a = await cli(); a.env({ t: "crear", n: "Ana", c: 1, cfg: { n: 3, prz: ["linea", "lleno"], auto: 0 } }); await a.hasta(c => c.d); const S = a.yo.sala; A.match(S, /^[A-Z]{4}$/);
  const js = [a]; for (const n of ["Luis", "ana", "<b>X</b>"]) { const c = await cli(); c.env({ t: "entrar", sala: S.toLowerCase(), n, c: 2 }); await c.hasta(x => x.d); js.push(c); }
  await a.hasta(c => c.d.jug.length === 4); console.log("nombres", a.d.jug.map(j => j.n)); const [, l, b, x] = js;
  l.a("empezar", mazo(36)); await l.hasta(c => c.msgs.some(m => m.e === "jefe")); a.a("empezar", mazo(10)); await a.hasta(c => c.msgs.some(m => m.e === "mazo")); l.a("cartones", 3); await l.hasta(c => c.d.nc === 3);
  a.a("empezar", mazo(36)); await a.hasta(c => c.d.fase === "juego"); await l.hasta(c => c.d.car.length === 3); A(!JSON.stringify(l.d).includes("tok") && !JSON.stringify(l.d).includes('"ord"')); A(!JSON.stringify(l.d).includes(a.d.car[0].id));
  l.a("bingo"); await l.hasta(c => c.msgs.some(m => m.e === "todavia"));
  // manual hasta la línea
  a.a("siguiente"); await a.hasta(c => c.d.sal.length === 1); while (!js.some(c => tiene(c.d, "linea"))) { const n = a.d.sal.length; a.a("siguiente"); for (const c of js) await c.hasta(q => q.d.sal.length === n + 1); await esp(5); }
  const g = js.find(c => tiene(c.d, "linea")); g.a("bingo"); await x.hasta(c => c.d.fase === "premio"); console.log("línea con", a.d.sal.length, "dibujos, gana", x.d.gan.map(q => q.n));
  A.deepEqual(js.map(c => JSON.stringify([c.d.sal, c.d.v])).filter((v, i, q) => q.indexOf(v) === i).length, 1); a.a("seguir"); await a.hasta(c => c.d.fase === "juego" && c.d.p === 1);
  // el creador desaparece: a los 20 s otro queda a cargo y la partida sigue
  a.w.terminate(); await l.hasta(c => !c.d.jug[0].on); const t = Date.now(); await l.hasta(c => c.d.adm !== a.yo.id, 24000); console.log("nuevo administrador tras", ((Date.now() - t) / 1000).toFixed(1), "s"); const ad = js.find(c => c.yo.id === l.d.adm); { const n = l.d.sal.length; ad.a("siguiente"); await l.hasta(c => c.d.sal.length === n + 1); }
  // reinicio del servidor a media partida
  const viejo = l.d, kv = b.k; await esp(50); { const n = l.d.sal.length; ad.a("siguiente"); await l.hasta(c => c.d.sal.length === n + 1); await esp(80); } const an = l.d; sv.kill("SIGKILL"); await esp(300); await prende();
  const f = await cli(); f.env({ t: "entrar", sala: S, k: "AAAA" + l.k.slice(4), n: "Intruso" }); await f.hasta(c => c.msgs.some(m => m.e === "nosala"));
  const b2 = await cli(); b2.env({ t: "entrar", sala: S, id: b.yo.id, tok: b.yo.tok, k: kv }); await b2.hasta(c => c.d); A.equal(b2.d.sal.length, an.sal.length - 1);
  const l2 = await cli(); l2.env({ t: "entrar", sala: S, id: l.yo.id, tok: l.yo.tok, k: l.k }); await l2.hasta(c => c.d); A.deepEqual(l2.d.sal, an.sal); A.deepEqual(l2.d.car, an.car); await b2.hasta(c => c.d.sal.length === an.sal.length); console.log("reinicio: sala recuperada con la copia más nueva,", l2.d.sal.length, "dibujos");
  const a2 = await cli(); a2.env({ t: "entrar", sala: S, id: a.yo.id, tok: a.yo.tok }); await a2.hasta(c => c.d); A.deepEqual(a2.d.car, a.d.car); const z = await cli(); z.env({ t: "entrar", sala: S, id: a.yo.id, tok: "0".repeat(32) }); await z.hasta(c => c.msgs.some(m => m.e === "fuera"));
  // otra sala: automático, se marca solo, nadie toca nada
  const q = await cli(); q.env({ t: "crear", n: "Auto", cfg: { n: 3, prz: ["linea"], auto: 5, sola: true } }); await q.hasta(c => c.d); const w = await cli(); w.env({ t: "entrar", sala: q.yo.sala, n: "Eva" }); await w.hasta(c => c.d); q.a("empezar", mazo(36)); await q.hasta(c => c.d.fase === "juego"); q.w.terminate(); await w.hasta(c => c.d.sal.length === 2, 13000); console.log("automático sigue sin el creador"); w.w.terminate(); await esp(300);
  const w2 = await cli(); w2.env({ t: "entrar", sala: q.yo.sala, id: w.yo.id, tok: w.yo.tok }); await w2.hasta(c => c.d); A.equal(w2.d.sal.length, 2); await w2.hasta(c => c.d.sal.length === 3, 6000);
  const n0 = await cli(); for (let i = 0; i < 80; i++) n0.w.readyState === 1 && n0.env({ t: "p" }); await esp(300); A.notEqual(n0.w.readyState, 1); console.log("inundación cortada\nOK"); sv.kill(); process.exit(0);
})().catch(e => { console.error("FALLO", e); sv.kill(); process.exit(1); });

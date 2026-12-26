/* Motor de Lobo: solo reglas, sin pantallas. g = estado de la partida */
const LOBO = {
  ESP: ["vidente", "bruja", "cazador", "nina", "cupido", "protector"],
  maxLobos: n => Math.max(1, Math.min(4, Math.floor((n - 1) / 3))),
  sugLobos: n => n < 8 ? 1 : n < 12 ? 2 : n < 17 ? 3 : 4,
  sugEsp: n => ["vidente", ...(n >= 6 ? ["cazador"] : []), ...(n >= 7 ? ["bruja"] : []), ...(n >= 9 ? ["nina"] : []), ...(n >= 11 ? ["protector"] : [])],
  crear(ids, adm, lobos, esp, o, mezcla) {
    const r = [...Array(lobos).fill("lobo"), ...esp]; while (r.length < ids.length) r.push("aldeano");
    const m = mezcla(r), rol = {}; ids.forEach((id, i) => rol[id] = m[i]);
    return { adm, ids: [...ids], rol, out: [], n: 0, may: null, conAlc: !!o.alc, ver: !!o.ver, lov: [], sana: true, mata: true, prev: null, no: {}, fall: [], caza: null, hereda: false, de: null, pasos: [], s: 0, log: [], win: null };
  },
  vivos: g => g.ids.filter(i => !g.out.includes(i)),
  lobos: g => LOBO.vivos(g).filter(i => g.rol[i] === "lobo"),
  quien: (g, r) => g.ids.filter(i => g.rol[i] === r),
  hay: (g, r) => LOBO.vivos(g).some(i => g.rol[i] === r),
  // Si los personajes se revelan al caer, los que ya no están no se llaman. Si no, se llaman igual para no delatar.
  noche(g) {
    g.n++; g.no = { p: null, w: null, h: false, x: null, v: null, c: [] }; g.fall = []; g.s = 0; g.pasos = ["dormir"];
    const en = r => LOBO.quien(g, r).length && (LOBO.hay(g, r) || !g.ver);
    if (g.n === 1 && LOBO.quien(g, "cupido").length) g.pasos.push("cupido", "amor");
    for (const r of ["protector", "lobo", "bruja", "vidente"]) if (en(r)) g.pasos.push(r);
  },
  // Elige a quién se puede tocar en cada paso
  opciones(g, r) {
    const v = LOBO.vivos(g);
    if (r === "lobo") return v.filter(i => g.rol[i] !== "lobo");
    if (r === "protector") return v.filter(i => i !== g.prev);
    if (r === "vidente") return v.filter(i => g.rol[i] !== "vidente");
    if (r === "veneno") return v.filter(i => i !== g.no.w);
    return v;
  },
  mixtos: g => g.lov.length === 2 && g.lov.every(i => !g.out.includes(i)) && g.lov.filter(i => g.rol[i] === "lobo").length === 1,
  caer(g, id, why) {
    if (g.out.includes(id)) return;
    g.out.push(id); g.fall.push({ id, why });
    if (g.rol[id] === "cazador") g.caza = id;
    if (g.may === id) g.hereda = true;
    if (g.lov.includes(id)) { const o = g.lov.find(i => i !== id); if (o != null) LOBO.caer(g, o, "amor"); }
  },
  amanecer(g) {
    const o = g.no, d = []; g.fall = []; g.de = "noche";
    const salvo = o.w != null && (o.w === o.p || o.h);
    if (o.w != null && !salvo) d.push([o.w, "lobo"]);
    if (o.x != null && !d.some(k => k[0] === o.x)) d.push([o.x, "veneno"]);
    g.log.push({ n: g.n, t: "noche", p: o.p, w: o.w, h: o.h, x: o.x, v: o.v, c: o.c, salvo });
    if (o.h) g.sana = false; if (o.x != null) g.mata = false; g.prev = o.p;
    d.sort((a, b) => g.ids.indexOf(a[0]) - g.ids.indexOf(b[0])).forEach(([i, w]) => LOBO.caer(g, i, w));
  },
  votar(g, id) { g.fall = []; g.de = "dia"; g.log.push({ n: g.n, t: "voto", id }); if (id != null) LOBO.caer(g, id, "voto"); },
  disparar(g, id) { const c = g.caza; g.caza = null; g.fall = []; g.log.push({ n: g.n, t: "caza", c, id }); if (id != null) LOBO.caer(g, id, "caza"); },
  ganador(g) {
    const v = LOBO.vivos(g), w = LOBO.lobos(g).length, mix = LOBO.mixtos(g);
    if (!v.length) return "nadie";
    if (mix) return v.length === 2 ? "amor" : null; // la pareja cruzada juega contra todos
    if (!w) return "pueblo";
    return w >= v.length - w ? "lobos" : null;
  },
  // Qué sigue después de anunciar las caídas
  sigue(g) {
    if (g.caza != null && LOBO.vivos(g).length) return "caza";
    const w = LOBO.ganador(g); if (w) { g.win = w; return "fin"; }
    if (g.hereda) return "hereda";
    if (g.de === "noche") return g.conAlc && g.may == null && g.n === 1 ? "alcalde" : "debate";
    return "noche";
  },
  ganaron(g) { return g.win === "amor" ? [...g.lov] : g.ids.filter(i => g.win === "lobos" ? g.rol[i] === "lobo" : g.win === "pueblo" ? g.rol[i] !== "lobo" : false).filter(i => !LOBO.cruzado(g, i)); },
  cruzado: (g, i) => g.lov.includes(i) && g.lov.filter(k => g.rol[k] === "lobo").length === 1
};
if (typeof module !== "undefined") module.exports = LOBO;

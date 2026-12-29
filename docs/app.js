"use strict";
{
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app"), sheet = $("#sheet"), stage = $("#stage"), land = $("#land");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = w => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const INK = "#1F2A6B", RED = "#D93A30", SUN = "#FFC531", MINT = "#8FE3C4", BLUE = "#2F5BEA", GREEN = "#12805A";
const AV = [RED, BLUE, SUN, GREEN, "#7A4BD8", "#FF9A3D", "#F7A8C4", INK];
const TEAMS = [["Equipo rojo", RED, "#fff"], ["Equipo azul", BLUE, "#fff"], ["Equipo amarillo", SUN, INK], ["Equipo verde", GREEN, "#fff"]];

/* ---------- estado ---------- */
const KEY = "tetoca.v1";
const S = {
  ig: null, ipts: {}, iused: {}, players: [], nid: 1, used: {}, mine: [], scr: "home", teams: [], game: null,
  set: { mode: "equipos", nt: 2, time: 60, laps: 1, cats: ["ninos", "animales", "acciones"], icats: ["animales", "casa", "deportes", "comida"], imps: 1, ihint: true, itime: 180, clue: "hablar", inv: false, sens: 1, sound: true, tap: false, bmode: "cat", blevel: "todos", blives: 3, bfuse: "normal", xn: 5, xtime: 90, xlaps: 1, xcats: ["ninos", "animales", "casa", "oficios"], qcats: ["familia", "navidad", "quepasa"], qmax: 20, vcats: ["geo", "his", "cie", "art", "cin", "dep", "per"], vmode: "uno", vn: 10, vtime: 20, ladm: 0, lcfg: null, lver: true, ltime: 180, nrol: "sala", nsize: 4, nprz: ["linea", "lleno"], nauto: 0, nvoz: true, rtipo: "crear", rvoz: null, rcfg: { n: 4, prz: ["linea", "lleno"], auto: 8, sola: false }, modos: {}, rcfgs: { probable: { max: 10, t: 30 }, impostor: { imps: 0, hint: true, t: 180 }, trivia: { n: 10, t: 20 }, poker: { pozo: 10, sb: .1, rounds: 10, t: 0, casa: null }, burra: { t: 0 } }, umodo: "app", uriv: 3, recu: true, recno: null }
};
const RCF = S.set.rcfgs; let NUEVO = true; // primera vez que se abre en este celular
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { NUEVO = false; Object.assign(S, o, { set: { ...S.set, ...o.set } }); } } catch {}
S.set.rcfgs = { ...RCF, ...S.set.rcfgs }; // juegos nuevos en celulares que ya tenían ajustes guardados
if (!S.x90) { S.set.xtime = 90; S.x90 = 1; } // 60 s quedaba corto: 90 pasa a ser lo normal
// Chrome y la app instalada comparten lo guardado. Solo escribe la ventana que se está usando; al volver a la otra, se pone al día antes de tocar nada
const VKEY = KEY + ".ventana", VEN = Math.random().toString(36).slice(2); let sinV = false;
const mia = () => { if (sinV) return true; try { const v = localStorage.getItem(VKEY); return v == null || v === VEN; } catch { return true; } };
if (!document.hidden) try { localStorage.setItem(VKEY, VEN); } catch { sinV = true; }
const alDia = () => { if (!document.hidden && !mia()) location.reload(); };
document.addEventListener("visibilitychange", alDia); addEventListener("focus", alDia); addEventListener("pageshow", alDia); addEventListener("pointerdown", alDia, true);
const save = () => { if (!mia()) return false; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } };
const here = () => S.players.filter(p => p.on);
const XP = {}; // jugadores de una sala: viven en otros celulares
const P = id => S.players.find(p => p.id === id) || XP[id] || { name: "Jugador", c: 0 };

/* ---------- personajes ---------- */
const HAT = {
  ninos: `<path d="M34 34a26 24 0 0 1 52 0z" fill="#D93A30"/><path d="M52 12a26 24 0 0 0-6 22h28a26 24 0 0 0-6-22z" fill="#fff"/><path d="M60 12V2" stroke="#1F2A6B" stroke-width="4"/><ellipse cx="46" cy="2" rx="14" ry="4.5" fill="#2F5BEA"/><ellipse cx="74" cy="2" rx="14" ry="4.5" fill="#2F5BEA"/>`,
  animales: `<circle cx="28" cy="28" r="15" fill="#1F2A6B"/><circle cx="92" cy="28" r="15" fill="#1F2A6B"/><circle cx="28" cy="28" r="7" fill="#F7A8C4"/><circle cx="92" cy="28" r="7" fill="#F7A8C4"/>`,
  comida: `<circle cx="42" cy="14" r="14" fill="#fff"/><circle cx="78" cy="14" r="14" fill="#fff"/><circle cx="60" cy="8" r="16" fill="#fff"/><path d="M38 16h44v18H38z" fill="#fff"/><path d="M38 27h44v7H38z" fill="#C9D0EA"/>`,
  lugares: `<ellipse cx="60" cy="31" rx="46" ry="8" fill="#fff"/><path d="M36 30q2-28 24-28t24 28z" fill="#fff"/><path d="M36 30l1-9h46l1 9z" fill="#D93A30"/>`,
  oficios: `<path d="M30 32a30 30 0 0 1 60 0z" fill="#FFC531"/><path d="M53 3h14v29H53z" fill="#fff"/><rect x="22" y="28" width="76" height="8" rx="4" fill="#FFC531"/>`,
  navidad: `<path d="M32 30Q40-4 92 6q-14 6-8 24z" fill="#D93A30"/><circle cx="94" cy="8" r="9" fill="#fff"/><rect x="26" y="25" width="68" height="13" rx="6.5" fill="#fff"/>`,
  jerga: `<path d="M30 34Q34 0 60 0t30 34z" fill="#D93A30"/><path d="M18 30h18v34q-12 0-18-12zM102 30H84v34q12 0 18-12z" fill="#D93A30"/><path d="M32 24l7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="0" r="7" fill="#8FE3C4"/>`,
  acciones: `<path d="M10 40q0-10 20-10h60q20 0 20 10v5H10z" fill="#fff"/><path d="M10 37h100" stroke="#2F5BEA" stroke-width="4"/><path d="M106 6q10 13 0 17-10-4 0-17z" fill="#2F5BEA"/>`,
  deportes: `<circle cx="60" cy="11" r="21" fill="#fff"/><path d="M60 2l9 7-3.500 10h-11L51 9z" fill="#1F2A6B"/><path d="M60 2v-12M69 9l11-4M65.500 19l7 9M54.500 19l-7 9M51 9l-11-4" stroke="#1F2A6B" stroke-width="3" stroke-linecap="round"/>`,
  casa: `<path d="M30 6h60v22q0 6-6 6H36q-6 0-6-6z" fill="#D93A30"/><path d="M30 14h-9v9h9M90 14h9v9h-9" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><rect x="25" y="1" width="70" height="8" rx="4" fill="#fff"/><circle cx="60" cy="-3" r="5" fill="#fff"/>`,
  poker: `<path d="M20 34q0-24 40-24t40 24z" fill="#fff"/><path d="M8 36q52-16 104 0-4 12-20 8-32-7-64 0-16 4-20-8z" fill="#8FE3C4"/><path d="M60 14l6 8-6 8-6-8z" fill="#D93A30"/>`,
  mias: `<path d="M32 32L28 6l18 12L60 0l14 18L92 6l-4 26z" fill="#D93A30"/><circle cx="60" cy="22" r="5" fill="#fff"/>`
};
const eye = (x, d = 0, e = 0) => `<circle cx="${x}" cy="56" r="11" fill="#fff"/><circle cx="${x + d}" cy="${56 + e}" r="6" fill="#141A40"/>`;
const arc = (x, up) => `<path d="M${x - 10} 58q10 ${up ? -13 : 13} 20 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
const mouth = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
const FACE = {
  side: () => eye(42, 4) + eye(78, 4), left: () => eye(42, -4) + eye(78, -4),
  wink: () => eye(42, -4) + arc(78, 1), up: () => eye(42, 0, -4) + eye(78, 0, -4), down: () => eye(42, 0, 4) + eye(78, 0, 4),
  yay: () => arc(42, 1) + arc(78, 1) + `<path d="M50 65h20q-2 12-10 12t-10-12z" fill="#fff"/>`,
  meh: () => eye(42, 0, 3) + eye(78, 0, 3) + mouth("M52 74h16"),
  mask: () => `<path d="M14 46q46-14 92 0 4 26-22 26-14 0-24-10-10 10-24 10-26 0-22-26z" fill="#141A40"/>` + eye(40, 4) + eye(80, 4),
  pelis: () => `<rect x="18" y="42" width="84" height="27" rx="8" fill="#fff"/><rect x="24" y="47" width="32" height="17" rx="4" fill="#D93A30"/><rect x="64" y="47" width="32" height="17" rx="4" fill="#2F5BEA"/>`
};
// T: color, cara, sombrero, brazos ("up", "wave"), celular en la frente
const T = (c, face = "side", o = {}) => {
  const arm = d => `<path d="${d}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`;
  const arms = { up: arm("M42 100Q14 100 6 70") + arm("M78 100Q106 100 114 70"), wave: arm("M42 104Q20 116 12 104") + arm("M78 100Q106 100 112 68"), hold: arm("M42 104Q0 96 8 34") + arm("M78 104Q120 96 112 34") }[o.arms] || "";
  return `<svg class="${o.cls || ""}" ${o.cls === "av" ? 'viewBox="-20 -1 160 160" aria-hidden="true"' : 'viewBox="0 -8 120 144" aria-hidden="true" data-t'}>${o.under || ""}${arms}<rect x="40" y="40" width="40" height="92" rx="16" fill="${c}"/><rect x="8" y="30" width="104" height="54" rx="21" fill="${c}"/>${o.piel || ""}${FACE[face]()}${o.hat ? HAT[o.hat] || "" : ""}${o.phone ? `<rect x="14" y="-2" width="92" height="42" rx="9" fill="#fff"/><rect x="21" y="4" width="78" height="30" rx="4" fill="${o.phone}"/><path d="M45 19l10 9 20-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</svg>`;
};
const av = p => T(AV[p.c % AV.length], "side", { cls: "av" });
const catFace = c => T(c.t, c.id === "pelis" ? "pelis" : "side", { hat: c.id });
const I = (d, w = 26, c = "currentColor") => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { back: "M15 5l-7 7 7 7", x: "M6 6l12 12M18 6L6 18", ok: "M5 13l5 5L20 7", skip: "M6 6l6 6-6 6M13 6l6 6-6 6", plus: "M12 5v14M5 12h14", pause: "M8 5v14M16 5v14", mix: "M4 7h4l8 10h4M17 14l3 3-3 3M4 17h4l2-3M14 9l2-2h4M17 4l3 3-3 3", minus: "M7 12h10", snd: "M4 10v4h4l5 4V6L8 10zM17 9q2 3 0 6", help: "M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .6-1.500 1.200-1.500 2.300M12 18.500v.1", home: "M4 11l8-7 8 7M6 10v10h12V10", mute: "M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4", trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" };

// Mismo botón de ayuda en todos los juegos, debajo del título
const helpBtn = (a, extra = "") => `<div class="help">${extra}<button class="btn white sm" data-a="${a}">${I(IC.help, 24)}Cómo se juega</button></div>`;
// Cierre igual en todos los juegos: jugar de nuevo, ajustes e inicio
const endBtns = (again, label, setup) => `<div class="ends3"><button class="btn" data-a="${again}">${label}</button><div><button class="btn white sm" data-a="${setup}">Ajustes</button><button class="btn white sm" data-a="home">${I(IC.home, 24)}Inicio</button></div></div>`;

/* ---------- que ningún personaje se pierda en el fondo ---------- */
const lumi = c => { const f = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, aRGB = h => h.length === 4 ? [1, 2, 3].map(i => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// Qué tan distintos se ven dos colores (OKLab): el rojo y el turquesa brillan igual, pero nadie los confunde
const oklab = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), l = Math.cbrt(.4122 * r + .5363 * g + .0514 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s]; }, seconfunden = (a, b) => Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i])) < .17;
const contorno = raiz => { for (const s of raiz.querySelectorAll('svg[data-t]:not([data-ct])')) {
  s.dataset.ct = ""; if (s.matches(".how section>svg,.how li>svg")) { const b = s.getBBox(); if (b.width) { const l = Math.hypot(b.width, b.height) * 1.1; s.setAttribute("viewBox", [b.x + b.width / 2 - l / 2, b.y + b.height / 2 - l / 2, l, l].map(n => n.toFixed(1)).join(" ")); } continue; } /* en la ayuda va centrado en su círculo */ const q = s.querySelectorAll(":scope > rect")[1], c = q && q.getAttribute("fill"); if (!c || c[0] !== "#") continue; const P = []; let n = s; for (; n && n.nodeType === 1; n = n.parentElement) { const z = getComputedStyle(n), b = (z.backgroundColor.match(/[\d.]+/g) || []).map(Number); if (z.backgroundImage !== "none") break; if (b.length === 3 || b[3] > 0) { P.push(b); if (b.length === 3 || b[3] > .98) break; } }
  let f = [255, 255, 255]; for (const b of P.reverse()) { const a = b[3] == null ? 1 : b[3]; f = f.map((v, i) => b[i] * a + v * (1 - a)); } const x = lumi(aRGB(c)), y = lumi(f), k = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); if (k < 1.95 && seconfunden(aRGB(c), f)) s.dataset.ct = x > .36 && y > .2 ? "i" : "b"; } };
new MutationObserver(() => contorno(app)).observe(app, { childList: true, subtree: true }); new MutationObserver(() => contorno(sheet)).observe(sheet, { childList: true, subtree: true });

/* ---------- sonido y vibración ---------- */
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
const { SND, wake, gana, fiesta, corta, figuras } = window.TTF({ on: () => S.set.sound, T, buzz, cols: ["#D93A30", "#2F5BEA", "#FFC531", "#12805A", "#7A4BD8", "#FF9A3D", "#F7A8C4", "#8FE3C4", "#1F2A6B"] }); // fiesta.js
const AN = window.TTAN({ app, sheet }); // movimiento
const FE = window.TTFE({ T, HAT, INK, RED, SUN, MINT, BLUE, GREEN, SND, AN, wake, fiesta, figuras }); let FON = FE.fon; // festivos.js: el verde de siempre, o el color de la fiesta del día
// La melodía de Te Toca suena al tocar el logo o a las mascotas (en una fiesta suena la suya, desde festivos.js).
// Cada nota la salta una, el logo late en cada "TO" y en las palmas chocan las manos. Al terminar queda todo como estaba
let BAILE = 0; const baila = () => { const h = app.querySelector(".home .hero"), D2 = h ? [...h.querySelectorAll(".duo>svg")] : [], { b, M, palmas, fuerte } = SND.TEMA, D = (M.reduce((x, q) => x + q[1], 0) + .6) * b; BAILE = performance.now() + D * 1000; if (D2.length < 2 || !AN.si()) return;
  let t = 0, n = 0; const N = []; for (const [q, d] of M) { if (q) N.push([t * b, n++ % 2]); t += d; }
  D2.forEach((s, m) => { const E = [...N.filter(x => x[1] === m).map(x => [x[0], 0]), ...palmas.map(k => [k * b, 1])].sort((x, y) => x[0] - y[0]), K1 = [[0, "0% 0%", "1 1"]], K2 = [[0, 0]], lado = m ? -1 : 1, orig = s.innerHTML;
    E.forEach(([a, p], i) => { const z = i + 1 < E.length ? E[i + 1][0] - (E[i + 1][1] ? .07 : 0) : D; // cada paso termina antes de que empiece el siguiente
      const F = p ? [[a - .07, `${lado * -1}% -5%`, ".98 1.03"], [a, `${lado * 5}% -11%`, "1.03 .98"], [a + .08, `${lado * 1.5}% -8%`, "1 1"], [a + .2, "0% 0%", "1.05 .94"], [a + .3, "0% 0%", "1 1"]] : [[a, "0% 0%", "1.04 .95"], [a + .12, "0% -13%", ".97 1.04"], [a + .24, "0% 0%", "1.06 .93"], [a + .3, "0% 0%", "1 1"]];
      F.forEach(f => { if (f[0] < z || f === F[0]) K1.push(f); }); K2.push([p ? a - .07 : a, 1], [Math.min(a + .24, z), 0]); });
    const T0 = x => Math.max(0, Math.min(1, x / D)), y = T([INK, RED][m], "yay", { arms: "up" }).replace(/^<svg[^>]*>|<\/svg>$/g, ""); s.innerHTML = `<g>${orig}</g><g opacity="0">${y}</g>`;
    const an = s.animate([...K1, [D, "0% 0%", "1 1"]].map(([x, translate, scale]) => ({ offset: T0(x), translate, scale, easing: "ease-in-out" })), { duration: D * 1000 }), W = K2.filter((x, i) => !(x[1] === 0 && K2[i + 1] && K2[i + 1][0] <= x[0] + .001)); // sin parpadear entre dos pasos pegados
    [...s.children].forEach((g, k) => g.animate([...W, [D, 0]].map(([x, v]) => ({ offset: T0(x), opacity: k ? v : 1 - v, easing: "steps(1,end)" })), { duration: D * 1000 })); an.onfinish = an.oncancel = () => { s.innerHTML = orig; }; });
  const w = h.querySelector(".word"); fuerte.forEach(k => w.animate([{ scale: "1" }, { scale: "1.05", offset: .35 }, { scale: "1" }], { duration: 300, delay: k * b * 1000, easing: "ease-out" }));
  const A1 = D2[0].getBoundingClientRect(), A2 = D2[1].getBoundingClientRect(), H = h.getBoundingClientRect(), c = document.createElement("i"); c.className = "choca"; c.setAttribute("aria-hidden", "true"); c.style.left = (A1.right + A2.left) / 2 - H.left + "px"; c.style.top = A1.top - H.top + A1.height * .2 + "px";
  c.innerHTML = `<svg viewBox="-30 -30 60 60">${[-90, -50, -130].map(g => `<path d="M12 0H25" transform="rotate(${g})"/>`).join("")}</svg>`; h.append(c); palmas.forEach(k => c.animate([{ scale: ".4", opacity: 1 }, { scale: "1.1", opacity: 1, offset: .5 }, { scale: "1.25", opacity: 0 }], { duration: 230, delay: k * b * 1000, easing: "ease-out" })); setTimeout(() => c.remove(), D * 1000); };
document.addEventListener("click", e => { if (S.scr !== "home" || FE.id || !e.target.closest || !e.target.closest(".home .hero")) return; wake(); if (performance.now() < BAILE) return; SND.tema(); baila(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { SND.calla(); BAILE = 0; } });
let tt; const toast = (m, alto) => { const t = $("#toast"); t.textContent = m; t.classList.add("alto"); t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); };

/* ---------- giro ----------
   u = cuánto mira la pantalla al techo: 1 techo, 0 vertical, -1 piso.
   No depende de si el celular está vertical u horizontal. */
const G = { live: false, u: 0, last: 0, armed: false, cb: null, view: null };
const DEG = Math.PI / 180;
const LIM = [.42, .55, .7];
addEventListener("deviceorientation", e => {
  if (e.beta == null || e.gamma == null) return;
  const u = Math.cos(e.beta * DEG) * Math.cos(e.gamma * DEG);
  G.u = G.live ? G.u + (u - G.u) * .45 : u; G.last = performance.now();
  if (!G.live) { G.live = true; if (S.scr === "setup" || sheet.dataset.k === "tilt") paintSensor(); }
  if (G.view) G.view(G.u);
  const lim = LIM[S.set.sens];
  if (Math.abs(G.u) < .28) G.armed = true;
  else if (G.armed && G.cb && Math.abs(G.u) > lim) { G.armed = false; G.cb(G.u > 0 !== S.set.inv ? "ok" : "paso"); }
});
const sensorOn = () => G.live && !S.set.tap;
let askMsg = "";
async function askSensor() {
  askMsg = "";
  try {
    const D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) await D.requestPermission().catch(() => {});
    if (window.claude && window.claude.use && !G.live) {
      const pm = await Promise.race([window.claude.use("permissions"), new Promise(r => setTimeout(r, 6000, null))]);
      if (pm) { S.reopen = "tilt"; save(); await pm.request(["motion"]); S.reopen = null; save(); }
      if (D && D.requestPermission) await D.requestPermission().catch(() => {});
    }
  } catch {}
  await new Promise(r => setTimeout(r, 1200));
  if (!G.live) askMsg = window.claude ? "Aquí no llega el giro. Abre este link en Chrome y permite el movimiento. Mientras, se juega tocando." : "Este equipo no tiene giro. Se juega tocando la pantalla.";
  paintSensor();
}

/* ---------- pantalla completa ---------- */
function bigScreen() {
  const d = document.documentElement;
  try { const r = d.requestFullscreen && !document.fullscreenElement ? d.requestFullscreen({ navigationUI: "hide" }) : null; if (r) r.catch(() => {}); } catch {}
}
const lockLand = () => { try { const r = screen.orientation.lock("landscape-primary"); r && r.catch(() => {}); } catch {} };
const unlock = () => { try { screen.orientation.unlock(); } catch {} };
let wl; const stayOn = async on => { try { if (on) wl = await navigator.wakeLock.request("screen"); else if (wl) { await wl.release(); wl = null; } } catch {} };
// En pantalla completa, algunos Android cuentan de más el alto de la barra del navegador (100dvh): se mide el alto real
const regla = document.createElement("div"); regla.style.cssText = "position:fixed;top:0;bottom:0;width:0;visibility:hidden;pointer-events:none"; document.body.append(regla);
const medir = () => { const h = regla.offsetHeight, r = document.documentElement.style; document.fullscreenElement && h > 200 ? r.setProperty("--alto", h + "px") : r.removeProperty("--alto"); };
["resize", "orientationchange"].forEach(e => addEventListener(e, medir)); document.addEventListener("fullscreenchange", () => [0, 150, 500, 1200].forEach(t => setTimeout(medir, t)));
const fitStage = () => stage.classList.toggle("rot", innerHeight > innerWidth);
addEventListener("resize", () => { fitStage(); if (!stage.hidden) fitWord(); });

/* ---------- pantallas ---------- */
const quieta = s => ["home", "runir", ...Object.values(PANT)].includes(s); // pantallas donde se puede poner la versión nueva sin cortar nada
// Al abrir Te Toca, una vez por apertura: ¿falta un reto de hoy? Solo aparece donde no corta nada; si se abrió a media partida, espera al inicio.
// Abrir es también volver después de media hora, o al día siguiente. Cerrarla con la X no la apaga: sale en la próxima apertura
const REC = { pend: false, ok: false, lee: () => { try { return JSON.parse(sessionStorage.getItem("tt.rec")); } catch { return null; } }, pon: () => { try { sessionStorage.setItem("tt.rec", JSON.stringify([Date.now(), TJ.reto.dia()])); } catch {} },
  abrio: async () => { if (AVI) await AVI.deja(); if (sheet.dataset.k === "lrec") return TJ.reto.falta() ? TJ.reto.abre() : close(); const v = REC.lee(); if (!v || Date.now() - v[0] > 18e5 || v[1] !== TJ.reto.dia()) REC.pend = true; setTimeout(REC.ve, 700); },
  ve: () => { if (!REC.ok || !REC.pend || document.hidden || !sheet.hidden || !stage.hidden || S.scr === "runir" || !quieta(S.scr) || /INPUT/.test((document.activeElement || {}).tagName)) return; REC.pend = false; if (TJ.reto.falta()) TJ.reto.abre(); } };
const go = s => { if (window.ttNueva && quieta(s)) { S.scr = s; save(); return location.reload(); } $("#toast").classList.remove("on"); corta(); if (s !== S.scr) { AN.limpia(); SND.calla(); BAILE = 0; } S.scr = s; save(); draw(); scrollTo(0, 0); if (s === "home" && REC.pend) setTimeout(REC.ve, 700); };
const theme = c => { document.body.style.background = c; $("meta[name=theme-color]").content = c; };
// clave: cambia cuando lo que se ve es otra pantalla, y no solo la misma con algo distinto. LL: lo que se mueve al llegar a cada una
const LL = {}, clave = () => { const d = RS.d, v = S.vg, l = S.lg; return S.scr !== "rroom" ? S.scr + (S.scr === "vask" && v ? `|${v.r}.${v.i}` : S.scr === "lnight" && l ? `|${l.n}.${l.s}` : S.scr === "qask" && S.qg ? `|${S.qg.n}` : S.scr === "ipass" && S.ig ? `|${S.ig.i}` : S.scr === "kgame" ? `|${K.open}` : S.scr === "lpass" && l ? `|${l.i}` : S.scr === "kpass" && K.g && K.g.round ? `|${K.g.round.n}.${K.g.round.pass}` : "") : !d ? "rcon" : ["r", d.juego, d.consulta ? "c" : d.faltan ? "f" : d.pausa ? "p" : d.fase, d.ronda, d.juego === "probable" ? d.n : d.juego === "trivia" ? d.i : ""].join(":"); };
function draw() { AN.antes(); FON = FE.fon; theme(FON); (SCR[S.scr] || SCR.home)(); FE.viste(SCR[S.scr] ? S.scr : "home"); const k = clave(); if (AN.despues(k)) { const f = LL[k.split("|")[0]] || LL[k.split(":").slice(0, 3).join(":")]; if (f) f(); } }
const seg = (k, arr) => `<div class="seg">${arr.map(([v, l]) => `<button data-a="set" data-k="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${S.set[k] === v}">${l}</button>`).join("")}</div>`;
const allCats = () => S.mine.length ? [...CATS, { id: "mias", name: "Mis palabras", bg: "#FFFFFF", ink: INK, t: INK, words: S.mine.map(m => m.w) }] : CATS;
// Mímica: una palabra sale solo si no se confunde con otra de NUESTRA lista.
// Valen el gesto, la cultura popular y los juegos de palabras (suspiro, leche de tigre).
const HABLA = [];
const SOLO = { comida: new Set("Anticuchos,Pollo a la brasa,Picarones,Pachamanca,Cuy chactado,Leche de tigre,Suspiro a la limeña,Tallarines verdes,Cancha,Lomo saltado,Rocoto relleno".split(",")) };
const NOMIMO = new Set("Cars,Rugby,Parapente,Olla".split(","));
const actuable = x => !NOMIMO.has(x.w) && (!SOLO[x.c] || SOLO[x.c].has(x.w));
const mimo = () => S.set.clue === "mimica";
const libres = () => allCats().filter(c => !mimo() || !HABLA.includes(c.id));
const picked = () => libres().filter(c => S.set.cats.includes(c.id));

const ipicked = () => allCats().filter(c => S.set.icats.includes(c.id));
const catGrid = key => { const on = key === "cats" ? picked() : ipicked(); return `<div class="cats">${allCats().map(c => `<button class="cat" style="--bg:${c.id === "animales" ? "#4FC79B" : c.bg};--fg:${c.ink}" data-a="cat" data-k="${key}" data-v="${c.id}" aria-pressed="${on.some(k => k.id === c.id)}" ${key === "cats" && mimo() && HABLA.includes(c.id) ? 'aria-disabled="true"' : ""}>${catFace(c)}<b>${c.name}</b><i>${I(IC.ok, 18, INK)}</i></button>`).join("")}<button class="cat new ${S.mine.length ? "" : "wide"}" data-a="mine">${I(IC.plus, 44)}<b>${S.mine.length ? "Editar mis palabras" : "Crear mis palabras"}</b></button></div>`; };

const CARD = { // tarjetas del inicio
  charadas: n => `<button class="gamecard" data-a="charadas"><div><h3>Charadas</h3><p>${n < 2 ? (n ? "Falta 1 jugador" : "Desde 2 jugadores") : "Celular en la frente"}</p></div>${T(RED, "up", { arms: "hold", phone: GREEN })}</button>`,
  impostor: n => `<button class="gamecard imp" data-a="impostor"><div><h3>Impostor</h3><p>${n < 3 ? (n ? `Falta${n === 2 ? " 1 jugador" : "n 2 jugadores"}` : "Desde 3 jugadores") : "Uno no sabe la palabra"}</p></div>${T(SUN, "mask", { arms: "wave" })}</button>`,
  poker: n => `<button class="gamecard pok" data-a="poker"><div><h3>Poker</h3><p>${S.pk && S.pk.g ? "Hay una partida en curso" : n < 3 ? "Solo o en grupo" : "Con o sin baraja"}</p></div>${T("#FF9A3D", "wink", { hat: "poker", arms: "up" })}</button>`,
  bomba: n => `<button class="gamecard bom" data-a="bomba"><div><h3>Bomba</h3><p>${n < 3 ? "Desde 3 jugadores" : "Que no te explote"}</p></div>${BOMB("#141A40", "up")}</button>`,
  tabu: n => `<button class="gamecard tab" data-a="tabu"><div><h3>Palabra prohibida</h3><p>${n < 4 ? "Desde 4 jugadores" : "Descríbela sin decir lo obvio"}</p></div>${T(SUN, "shh")}</button>`,
  probable: n => `<button class="gamecard pro" data-a="probable"><div><h3>¿Quién es más probable?</h3><p>${n < 3 ? "Desde 3 jugadores" : "Todos señalan"}</p></div>${DEDO("#fff")}</button>`,
  trivia: n => `<button class="gamecard tri" data-a="trivia"><div><h3>Trivia</h3><p>Solo o en grupo</p></div>${T(BLUE, "side", { hat: "birrete" })}</button>`,
  lobo: n => `<button class="gamecard lob" data-a="lobo"><div><h3>Lobo</h3><p>${n < 6 ? "Desde 6 personas" : "Duerme con un ojo abierto"}</p></div>${T("#8A93B8", "lobo", { hat: "lobo" })}</button>`,
  bingo: n => `<button class="gamecard bin" data-a="bingo"><div><h3>Bingo</h3><p>Un cartón en cada celular</p></div>${T(SUN, "yay", { hat: "bingo", arms: "up" })}</button>`,
  burra: n => `<button class="gamecard bur" data-a="burra"><div><h3>La Burra</h3><p>El último en salvarse pierde</p></div>${BURRA({ arms: "wave" })}</button>`
};
// Los créditos del final del inicio
const REDES = [["YouTube", "https://www.youtube.com/@RedStein", "M6.500 5h11A3.500 3.500 0 0 1 21 8.500v7a3.500 3.500 0 0 1-3.500 3.500h-11A3.500 3.500 0 0 1 3 15.500v-7A3.500 3.500 0 0 1 6.500 5M10.500 9.500v5l4-2.500z"], ["TikTok", "https://www.tiktok.com/@redstein_la", "M9.500 17.500V5.500L18 4v11.500M9.500 17.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0M18 15.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0"], ["GitHub", "https://github.com/RedSteinYT", "M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"]];
const SCR = {
  home() {
    const n = here().length;
    app.innerHTML = `<div class="scr home">
      <div class="top htp">${window.TT_WEB ? `<button class="btn white sm shr ins" data-a="insta">${I("M7 2.500h10a1.500 1.500 0 0 1 1.500 1.500v16a1.500 1.500 0 0 1-1.500 1.500H7A1.500 1.500 0 0 1 5.500 20V4A1.500 1.500 0 0 1 7 2.500M12 7v7M9 11.500l3 3 3-3", 24)}Instalar</button>` : ""}${window.TT_PAGINA ? `<button class="btn white sm shr" data-a="share">${I("M12 15V4M8 7.500L12 3.500l4 4M6 12H5v8h14v-8h-1", 24)}Compartir</button>` : "<claude-share></claude-share>"}${window.TT_WEB ? `<button class="ico rcm" data-a="lavcam" aria-pressed="${!!(AVI && AVI.on())}" aria-label="Notificaciones">${I("M6 16.500V11a6 6 0 0 1 12 0v5.500l2 2H4zM10 21.500h4", 26)}</button>` : ""}<button class="ico" data-a="sound" aria-label="${S.set.sound ? "Silenciar" : "Activar sonido"}">${I(S.set.sound ? IC.snd : IC.mute)}</button></div>
      <div class="hero"><h1 class="word">Te Toca</h1><div class="duo">${T(INK, "side", { arms: "wave" })}${T(RED, "wink", { arms: "up" })}</div></div>
      <div class="panel">
        <h2>¿Quiénes juegan hoy?</h2>
        <div class="chips">${S.players.map(p => `<button class="chip" data-a="toggle" data-v="${p.id}" aria-pressed="${!!p.on}">${av(p)}<span>${esc(p.name)}</span></button>`).join("")}
          <button class="chip add" data-a="people">${I(IC.plus, 22)}<span>${S.players.length ? "Editar lista" : "Agregar jugadores"}</span></button></div>
        <button class="debt unir" data-a="runir">${I("M10 4H5v16h5M10 12h10M16 8l4 4-4 4", 28)}<span><b>Unirme a una sala</b><em>Con el código de otro celular</em></span>${I("M9 5l7 7-7 7")}</button>
        <h2>Elige un juego</h2><div class="gtab">${TJ.GRU.map(([k, t]) => `<button data-a="gru" data-v="${k}">${t.replace(/^De (.)/, (_, c) => c.toUpperCase())}</button>`).join("")}</div>${TJ.GRU.map(([k, t, L]) => `<h2 id="gru-${k}">${t}</h2><div class="games">${L.map(j => CARD[j] ? CARD[j](n) : TJ.tarjeta(j)).join("")}</div>`).join("")}
        <button class="debt" data-a="khist">${I(CLK, 28)}<span><b>Historial de poker</b><em>${owed() ? `${owed() === 1 ? "Falta 1 pago" : `Faltan ${owed()} pagos`}` : past().length ? "Todo está pagado" : "Aún no hay partidas"}</em></span>${I("M9 5l7 7-7 7")}</button>
        ${window.TT_WEB ? `<button class="nver" data-a="nvbusca">${I("M20 11a8 8 0 1 0-2.500 6.500M20 5v6h-6", 22)}<span>Versión ${window.TT_NUM}, ${window.TT_VER}</span><b id="nver">Buscar versión nueva</b></button>` : ""}
        <footer class="cred">${T(RED, "yay")}<p>Hecho por <b>RedStein</b></p><nav aria-label="RedStein en internet">${REDES.map(([n, u, d]) => `<a href="${u}" target="_blank" rel="noopener">${I(d, 24)}${n}</a>`).join("")}</nav></footer>
      </div></div>`;
  },
  setup() {
    const g = here(), eq = S.set.mode === "equipos" && g.length >= 4;
    const words = picked().reduce((a, c) => a + c.words.length, 0);
    app.innerHTML = `<div class="scr">
      <div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Charadas</h1></div>${helpBtn("how")}
      <section class="sec opts" style="margin-top:18px"><div><span class="lb">Las pistas se dan</span>${seg("clue", [["hablar", "Hablando"], ["mimica", "Con mímica"]])}<p style="margin-top:8px">${mimo() ? "Solo gestos, sin hablar ni hacer sonidos. Salen únicamente palabras que se pueden actuar." : "Describan todo lo que quieran, sin decir la palabra ni partes de ella."}</p></div></section>
      <section class="sec"><h2>Categorías <button class="link" data-a="allcats" data-k="cats">${picked().length === libres().length ? "Quitar todas" : "Elegir todas"}</button></h2>
        ${catGrid("cats")}</section>
      <section class="sec opts">
        ${g.length >= 4 ? `<div><span class="lb">Se juega</span>${seg("mode", [["equipos", "Por equipos"], ["todos", "Cada uno por su lado"]])}</div>` : ""}
        ${eq && g.length >= 6 ? `<div><span class="lb">Cuántos equipos</span>${seg("nt", [2, 3, 4].filter(x => x * 2 <= g.length).map(x => [x, x]))}</div>` : ""}
        <div><span class="lb">Tiempo por turno</span>${seg("time", [[45, "45 s"], [60, "60 s"], [90, "90 s"], [120, "2 min"]])}</div>
        <div><span class="lb">Turnos por persona</span>${seg("laps", [[1, 1], [2, 2], [3, 3]])}</div></section>
      ${eq ? `<section class="sec"><h2>Equipos <button class="link" data-a="mix">Mezclar</button></h2>
        ${S.teams.map((t, i) => `<div class="team" style="--bg:${TEAMS[i][1]};--fg:${TEAMS[i][2]}"><h3>${TEAMS[i][0]}</h3><div class="chips">${t.map(id => `<button class="chip" data-a="move" data-v="${id}" data-t="${i}">${av(P(id))}<span>${esc(P(id).name)}</span></button>`).join("") || `<span class="none">Sin jugadores</span>`}</div></div>`).join("")}
        <p style="margin-top:10px">Toca un nombre para cambiarlo de equipo.</p></section>` : ""}
      <section class="sec"><div class="sensor" id="sens"></div></section>
      <div class="foot"><button class="btn" data-a="start" aria-disabled="${!words}">${words ? "Empezar" : "Elige una categoría"}</button></div></div>`;
    paintSensor();
  },
  turn() {
    const g = S.game, t = g.turns[g.i], p = P(t.p), tm = t.t != null ? TEAMS[t.t] : null;
    const bg = tm ? tm[1] : AV[p.c % AV.length], fg = tm ? tm[2] : [SUN, "#FF9A3D", "#F7A8C4"].includes(bg) ? INK : "#fff";
    theme(bg);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}">
      <div class="top"><button class="ico" style="color:${INK}" data-a="quit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span><b>Turno ${g.i + 1} de ${g.turns.length}</b></div>
      <div class="turn"><div class="pop">${T(fg === INK ? INK : SUN, "side", { arms: "up" })}</div>
        <p class="te">Te toca,</p><h1 class="big">${esc(p.name)}</h1>
        <p>${tm ? `Adivinas para el ${tm[0].toLowerCase()}. Solo tu equipo te da pistas, ${mimo() ? "con mímica" : "hablando"}.` : `Todos te dan pistas ${mimo() ? "con mímica" : "hablando"}. Tú adivinas.`}</p></div>
      <div style="padding-top:16px"><button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="ready">Tengo el celular</button></div></div>`;
  },
  result() {
    const g = S.game, t = g.turns[g.i], ok = t.words.filter(w => w.s === "ok").length;
    app.innerHTML = `<div class="scr"><div class="score"><span class="n">${ok}</span><div><h1>${ok === 1 ? "acierto" : "aciertos"} de ${esc(P(t.p).name)}</h1><p>¿Algo quedó mal? Toca la palabra para corregirla.</p></div></div>
      <ul class="list">${t.words.map((w, i) => `<li class="${w.s}"><button data-a="fix" data-v="${i}"><i class="st">${I({ ok: IC.ok, paso: IC.skip, no: IC.minus }[w.s], 24, w.s === "ok" ? "#fff" : INK)}</i><span>${esc(w.w)}</span>${foto(w.w)}<em>${{ ok: "Acertada", paso: "Pasada", no: "Sin tiempo" }[w.s]}</em></button></li>`).join("")}</ul>
      <div class="foot" style="background:${FON}"><button class="btn" data-a="next">${g.i + 1 < g.turns.length ? `Le toca a ${esc(P(g.turns[g.i + 1].p).name)}` : "Ver quién ganó"}</button></div></div>`;
  },
  final() {
    const g = S.game, m = new Map();
    for (const t of g.turns) { const k = t.t != null ? t.t : "p" + t.p; const o = m.get(k) || { n: t.t != null ? TEAMS[t.t][0] : P(t.p).name, c: t.t != null ? TEAMS[t.t][1] : AV[P(t.p).c % AV.length], s: 0 }; o.s += t.words.filter(w => w.s === "ok").length; m.set(k, o); }
    const r = [...m.values()].sort((a, b) => b.s - a.s), top = r.filter(x => x.s === r[0].s);
    theme(SUN);
    app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}">
      <div class="turn" style="flex:none;padding-top:20px"><div class="pop">${T(top[0].c === SUN ? INK : top[0].c, "yay", { arms: "up", hat: "mias" })}</div><h1 class="big" style="font-size:clamp(38px,11vw,56px)">${top.length > 1 ? "¡Empate!" : `¡Ganó ${esc(top[0].n.replace("Equipo", "el equipo"))}!`}</h1></div>
      <div class="rank">${r.map(x => `<div>${T(x.c, x.s === r[0].s ? "yay" : "side")}<span>${esc(x.n)}</span><strong>${x.s}</strong></div>`).join("")}</div>
      ${endBtns("again", "Jugar otra vez", "charadas")}</div>`;
  },
  /* ----- Impostor ----- */
  isetup() {
    const n = here().length, mx = maxImp(n); S.set.imps = Math.min(S.set.imps, mx);
    const all = ipicked().length === allCats().length, ok = ipicked().length;
    app.innerHTML = `<div class="scr">
      <div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Impostor</h1></div>${helpBtn("ihow")}${modoSeg("impostor", "El celular pasa por todos.")}
      ${enSala("impostor") ? rpanel("impostor", "", `<section class="sec opts">${RJ.impostor.conf(rcget("impostor"), "rcs0")}</section><section class="sec">${RJ.impostor.cats()}</section>`, RJ.impostor.falta()) : `<section class="sec opts">
        ${mx > 1 ? `<div><span class="lb">Impostores entre ${n} jugadores</span>${seg("imps", Array.from({ length: mx }, (_, i) => [i + 1, i + 1]))}</div>` : ""}
        <div><span class="lb">El impostor recibe</span>${seg("ihint", [[true, "La categoría"], [false, "Ninguna pista"]])}</div>
        <div><span class="lb">Tiempo para conversar</span>${seg("itime", [[120, "2 min"], [180, "3 min"], [300, "5 min"], [0, "Libre"]])}</div></section>
      <section class="sec"><h2>Categorías <button class="link" data-a="allcats" data-k="icats">${all ? "Quitar todas" : "Elegir todas"}</button></h2>${catGrid("icats")}</section>
      ${Object.keys(S.ipts).length ? `<section class="sec"><h2>Puntos de hoy <button class="link" data-a="izero">Empezar de cero</button></h2>${irank()}</section>` : ""}
      <div class="foot"><button class="btn" data-a="istart" aria-disabled="${!ok}">${pide3(ok ? "Repartir palabras" : "Elige una categoría")}</button></div>`}</div>`;
  },
  ipass() {
    const g = S.ig, p = P(g.ord[g.i]), bg = AV[p.c % AV.length], fg = lightBg(bg) ? INK : "#fff"; theme(bg);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}">
      <div class="top"><button class="ico" style="color:${INK}" data-a="quit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span><b>${g.i + 1} de ${g.ord.length}</b></div>
      <div class="secret" id="hold" role="button" tabindex="0" aria-label="Mantén presionado para ver tu palabra"><div class="back">${T(lightBg(bg) ? INK : SUN, "side")}<h1 class="big">${esc(p.name)}</h1><p>Mantén presionado aquí para ver tu palabra. Que nadie más mire.</p></div></div>
      <div style="padding-top:16px"><button class="btn ${bg === SUN ? "ink" : "sun"}" id="seen" data-a="iseen" style="visibility:hidden">${g.i + 1 < g.ord.length ? `Pasar a ${esc(P(g.ord[g.i + 1]).name)}` : "Empezar la ronda"}</button></div></div>`;
  },
  italk() {
    const g = S.ig, live = alive(), first = P(g.first); theme(INK);
    app.innerHTML = `<div class="full" style="--bg:${INK};--fg:#fff">
      <div class="top"><button class="ico" style="color:${INK}" data-a="quit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span>${g.left ? `<button class="ico" style="color:${INK}" data-a="ihold" aria-label="${g.on ? "Pausar" : "Seguir"}">${I(g.on ? IC.pause : "M8 5l11 7-11 7z")}</button>` : ""}</div>
      <div class="turn">${T(onInk(first), "yay", { arms: "wave" })}<p class="te">Empieza</p><h1 class="big">${esc(first.name)}</h1>
        <p>Cada uno dice una palabra relacionada con la secreta, sin delatarla. Luego conversen y voten.</p>
        ${S.set.itime ? `<div class="clock" id="clk">${mmss(g.left)}</div>` : ""}</div>
      <div class="stick" style="background:linear-gradient(transparent,${INK} 26%)"><p style="text-align:center;margin-bottom:14px">${left2(live.length, g.imp.filter(i => !g.out.includes(i)).length)}</p><button class="btn sun" data-a="ivote">Votar</button></div></div>`;
    iclock();
  },
  ivote() {
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="iback" aria-label="Volver a conversar">${I(IC.back)}</button><h1>¿Quién es?</h1></div>
      <p style="margin:12px 0 18px">A la cuenta de tres, todos señalan a alguien. Toca al más señalado.</p>
      <div class="vote">${alive().map(id => `<button data-a="ipick" data-v="${id}" style="--bg:${AV[P(id).c % AV.length]};--fg:${lightBg(AV[P(id).c % AV.length]) ? INK : "#fff"}">${T(lightBg(AV[P(id).c % AV.length]) ? INK : SUN, "side")}<b>${esc(P(id).name)}</b></button>`).join("")}</div>
      <div class="foot"><button class="btn white" data-a="iback">Hubo empate, seguir conversando</button></div></div>`;
  },
  ireveal() {
    const g = S.ig, p = P(g.last), was = g.imp.includes(g.last), bg = was ? GREEN : RED; theme(bg);
    const rest = g.imp.filter(i => !g.out.includes(i)).length;
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:#fff"><div class="turn"><div class="pop">${was ? T(SUN, "mask", { arms: "up" }) : T(SUN, "meh")}</div><h1 class="big">${esc(p.name)}</h1><p class="te">${was ? "era impostor" : "era inocente"}</p>
      <p>${was ? (rest ? `Todavía queda${rest > 1 ? "n" : ""} ${rest}.` : "Última oportunidad: que diga cuál cree que es la palabra secreta.") : "El impostor sigue entre ustedes."}</p></div>
      <div style="display:grid;gap:16px">${was && !rest ? `<button class="btn sun" data-a="iend" data-v="robo">Adivinó la palabra</button><button class="btn white" data-a="iend" data-v="inocentes">No adivinó</button>` : `<button class="btn sun" data-a="iagain">Otra ronda de pistas</button>`}</div></div>`;
  },
  iresult() {
    const g = S.ig, win = g.win === "inocentes", bg = win ? MINT : SUN; theme(bg);
    const names = g.imp.map(i => esc(P(i).name)), imps = names.length > 1 ? names.slice(0, -1).join(", ") + " y " + names.at(-1) : names[0];
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${INK}">
      <div class="turn" style="flex:none;padding-top:8px"><h1 class="big" style="font-size:clamp(34px,10vw,52px)">${win ? "¡Ganan los inocentes!" : g.imp.length > 1 ? "¡Ganan los impostores!" : "¡Gana el impostor!"}</h1>
        <p>${g.win === "robo" ? "Lo descubrieron, pero adivinó la palabra." : win ? "Lo descubrieron y no supo la palabra." : "Nadie logró atraparlo a tiempo."}</p>
        <div class="tile pop" style="--t:${g.bg}">${tileIn(g.w, g.c)}</div><h2 style="font-size:32px">${esc(g.w)}</h2>
        <p class="te">${g.imp.length > 1 ? "Impostores" : "Impostor"}: ${imps}</p></div>
      ${irank()}${endBtns("istart", "Otra ronda", "isetup")}</div>`;
  }
};

// En un solo celular hacen falta 3: el botón lleva a agregarlos
const n3 = () => Math.max(0, 3 - here().length), pide3 = t => n3() ? `Falta${n3() > 1 ? "n" : ""} ${n3()} ${n3() > 1 ? "jugadores" : "jugador"}: agregar` : t;
const faltan3 = () => { if (!n3()) return false; A.people(); toast(S.players.length > 2 ? "Marca al menos 3 jugadores en el inicio" : "Agrega al menos 3 jugadores", 1); return true; };
/* ---------- lógica de Impostor ---------- */
const lightBg = c => [SUN, "#FF9A3D", "#F7A8C4", MINT, FON].includes(c);
const onInk = p => { const c = AV[p.c % AV.length]; return c === INK ? MINT : c; };
const maxImp = n => Math.max(1, Math.min(4, Math.floor((n - 1) / 2)));
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const left2 = (n, k) => `Quedan ${n} jugadores y ${k} ${k === 1 ? "impostor" : "impostores"}`;
const alive = () => S.ig.ord.filter(i => !S.ig.out.includes(i));
const tileIn = (w, c) => foto(w) || catFace(allCats().find(k => k.id === c) || CATS[0]);
const irank = () => { const r = here().map(p => [p, S.ipts[p.id] || 0]).sort((a, b) => b[1] - a[1]); return `<div class="rank small">${r.map(([p, n]) => `<div>${av(p)}<span>${esc(p.name)}</span><strong>${n}</strong></div>`).join("")}</div>`; };
function newImp() {
  let all = ipicked().flatMap(c => c.words.map(x => ({ w: x.split("|")[0], c: c.id, bg: c.bg })));
  let fr = all.filter(x => !S.iused[x.w]); if (!fr.length) { all.forEach(x => delete S.iused[x.w]); fr = all; }
  const cs = [...new Set(fr.map(x => x.c))], cat = shuffle(cs)[0], x = shuffle(fr.filter(y => y.c === cat))[0]; S.iused[x.w] = 1;
  const ids = here().map(p => p.id), ord = shuffle(ids), k = Math.min(S.set.imps, maxImp(ids.length));
  // sin pista, el marco del impostor toma otro color para no delatar la categoría ni a él
  const fake = S.set.ihint ? x.bg : shuffle(CATS.filter(c => c.id !== x.c))[0].bg;
  S.ig = { ...x, fake, ord, imp: shuffle(ids).slice(0, k), i: 0, out: [], first: shuffle(ids)[0], left: S.set.itime * 1000, on: true, hint: S.set.ihint };
  const f = FOTOS[slug(x.w)]; if (f) { pre[f.h] = new Image(); pre[f.h].src = `hojas/${f.h}.webp`; }
  go("ipass");
}
const show = on => {
  const h = $("#hold"); if (!h || h.classList.contains("on") === on) return; if (S.scr === "rroom") return rshow(h, on); if (S.scr === "kpass") return kshowMine(h, on); if (S.scr === "lpass") return lshow(h, on); const g = S.ig, id = g.ord[g.i], im = g.imp.includes(id);
  h.classList.toggle("on", on); const old = $(".front", h); if (old) old.remove();
  if (!on) { const b = $("#seen"); if (b) b.style.visibility = "visible"; return; }
  buzz(20); const d = document.createElement("div"); d.className = "front";
  d.innerHTML = `<div class="tile" style="--t:${im ? g.fake : g.bg}">${im ? T(lightBg(g.fake) || g.fake === "#FDBF1E" ? INK : SUN, "mask") : tileIn(g.w, g.c)}</div><h1>${im ? "Eres impostor" : esc(g.w)}</h1><p>${im ? (g.hint ? `Pista: ${esc((allCats().find(c => c.id === g.c) || {}).name || "")}` : "Disimula y descubre la palabra") : "Esta es la palabra secreta"}</p>`; h.append(d);
};
document.addEventListener("pointerdown", e => { if (e.target.closest("#hold")) { e.preventDefault(); wake(); show(true); } });
for (const v of ["pointerup", "pointercancel", "blur"]) addEventListener(v, () => show(false));
document.addEventListener("visibilitychange", () => document.hidden && show(false));
document.addEventListener("keydown", e => { if (e.key === " " && e.target.id === "hold") { e.preventDefault(); show(true); } });
document.addEventListener("keyup", e => e.key === " " && show(false));
let ick;
function iclock() {
  clearInterval(ick); const g = S.ig; if (!g || !S.set.itime || !g.on) return; let t = performance.now(), sec = -1;
  ick = setInterval(() => {
    if (S.scr !== "italk" || S.ig !== g || !g.on) return clearInterval(ick);
    const n = performance.now(); g.left = Math.max(0, g.left - (n - t)); t = n; const c = $("#clk"), k = Math.ceil(g.left / 1000);
    if (k !== sec) { sec = k; if (c) { c.textContent = mmss(g.left); c.classList.toggle("low", k <= 10); } if (k <= 10 && k > 0) SND.tick(k); if (k % 5 === 0) save(); }
    if (g.left <= 0) { clearInterval(ick); SND.tiempo(); buzz([200, 80, 300]); toast("Se acabó el tiempo. ¡A votar!"); go("ivote"); }
  }, 200);
}
function ifinish(win) {
  const g = S.ig; g.win = win; const good = win === "inocentes";
  g.ord.forEach(id => { const im = g.imp.includes(id); if (good && !im) S.ipts[id] = (S.ipts[id] || 0) + 1; if (!good && im) S.ipts[id] = (S.ipts[id] || 0) + 2; S.ipts[id] = S.ipts[id] || 0; });
  go("iresult"); gana(); SND.en(60, "platillo");
}

function paintSensor() {
  const b = $("#sens");
  if (b) b.innerHTML = sensorOn()
    ? `${T(GREEN, "yay")}<p><b>Giro listo</b>Arriba acertada, abajo paso.</p><button class="link" data-a="tilt">Probar</button>`
    : `${T(INK, "side")}<p><b>Jugar tocando</b>${S.set.tap ? "El giro está apagado." : "Activa el giro para jugar con el celular en la frente."}</p><button class="link" data-a="tilt">Activar</button>`;
  if (sheet.dataset.k === "tilt") SH.tilt();
}

/* ---------- hojas ---------- */
const open = (k, title, html) => {
  const anim = sheet.dataset.k === k; sheet.dataset.k = k; sheet.hidden = false;
  sheet.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="${title}" ${anim ? 'style="animation:none"' : ""}><div class="top"><h2>${title}</h2><button class="ico" data-a="close" aria-label="Cerrar">${I(IC.x)}</button></div>${html}</div>`;
};
const close = () => { if (sheet.dataset.k === "rqr") rqstop(); if (sheet.dataset.k === "lrec") { REC.pend = false; REC.pon(); } AN.baja(); sheet.hidden = true; sheet.dataset.k = ""; sheet.innerHTML = ""; G.view = null; if (stage.hidden) G.cb = null; draw(); };
let newImg = "";
const SH = {
  people() {
    open("people", "Jugadores", `<form class="field" data-f="player"><input id="pname" maxlength="14" placeholder="Nombre" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Nombre del jugador"><button class="btn">Agregar</button></form>
      <div class="people">${S.players.map(p => `<div>${av(p)}<span>${esc(p.name)}</span><button data-a="delp" data-v="${p.id}" aria-label="Borrar a ${esc(p.name)}">${I(IC.trash, 24)}</button></div>`).join("")}</div>
      ${S.players.length ? `<p>La lista queda guardada para la próxima reunión.</p><button class="btn ink" data-a="close">Listo</button>` : `<p>Escribe los nombres uno por uno.</p>`}`);
  },
  mine() {
    open("mine", "Mis palabras", `<p>Chistes internos, familiares, lo que quieran. La foto es opcional.</p>
      <form data-f="word"><div class="field" style="margin-bottom:10px"><input id="mword" maxlength="28" placeholder="Palabra o frase" autocomplete="off" enterkeyhint="done" aria-label="Palabra o frase"><button class="btn">Agregar</button></div>
      <label class="btn white sm" style="box-shadow:inset 0 0 0 3px ${INK};cursor:pointer">${newImg ? `<img src="${newImg}" alt="" style="width:36px;height:36px;border-radius:9px;object-fit:cover">Cambiar foto` : "Elegir foto"}<input type="file" id="mfile" accept="image/*" hidden></label></form>
      <div class="people">${S.mine.map((m, i) => `<div>${m.img ? `<img src="${m.img}" alt="">` : ""}<span>${esc(m.w)}</span><button data-a="delw" data-v="${i}" aria-label="Borrar ${esc(m.w)}">${I(IC.trash, 24)}</button></div>`).join("")}</div>
      ${S.mine.length ? `<button class="btn ink" data-a="close">Listo</button>` : ""}`);
  },
  how() {
    open("how", "Cómo se juega", `<ul class="how">
      <li>${T(RED, "up", { arms: "hold", phone: GREEN })}<span>Ponte el celular en la frente, echado y con la pantalla hacia los demás.</span></li>
      <li>${T(INK, "side", { arms: "wave" })}<span>Te dan pistas <b>hablando</b>, sin decir la palabra, o <b>con mímica</b>, sin hablar. Lo eligen antes de empezar.</span></li>
      <li>${T(GREEN, "yay", { arms: "up" })}<span><b>¿Acertaste?</b> Gira la pantalla hacia el techo.</span></li>
      <li>${T("#B57A00", "down")}<span><b>¿No sale?</b> Gira la pantalla hacia el piso y pasa a otra.</span></li></ul>
      <p>Después de cada giro, vuelve a ponerlo derecho para ver la siguiente palabra.</p><button class="btn ink" data-a="close">Entendido</button>`);
  },
  ihow() {
    open("ihow", "Cómo se juega", `<ul class="how">
      <li>${T(INK, "side")}<span>El celular pasa por todos. Cada uno ve en secreto la <b>misma palabra</b>, menos el impostor.</span></li>
      <li>${T(GREEN, "wink", { arms: "wave" })}<span>Por turnos, digan <b>una palabra relacionada</b>. Ni muy obvia ni muy rara.</span></li>
      <li>${T(RED, "mask")}<span>El impostor <b>disimula</b> y trata de descubrir cuál es.</span></li>
      <li>${T("#B57A00", "up", { arms: "up" })}<span>Voten. Si lo atrapan, todavía puede ganar si <b>adivina la palabra</b>.</span></li></ul>
      <p>Si ganan los inocentes, 1 punto para cada uno. Si gana el impostor, 2 puntos para él.</p><div class="ej"><b>Con varios celulares</b><p>Cada uno ve su palabra en el suyo y el voto es secreto. Se vota cuando lo pide más de la mitad, y si hay empate no sale nadie. Al impostor descubierto le toca escribir la palabra: tiene un solo intento. Si alguien se va, los demás votan si siguen: el empate termina la partida, y también si no llegan al mínimo.</p></div><button class="btn ink" data-a="close">Entendido</button>`);
  },
  tilt() {
    const on = G.live;
    open("tilt", "Giro del celular", on ? `<p>Sostén el celular derecho frente a ti y gíralo.</p><div class="tilt" id="tl">${T(INK, "side")}<span>Derecho</span></div>
      <div class="opts"><div><span class="lb">Cuánto hay que girar</span>${seg("sens", [[0, "Poco"], [1, "Normal"], [2, "Mucho"]])}</div>
      <div><span class="lb">Hacia arriba es</span>${seg("inv", [[false, "Acertada"], [true, "Paso"]])}</div>
      <div><span class="lb">Jugar con</span>${seg("tap", [[false, "Giro"], [true, "Toques"]])}</div></div><div style="margin-top:20px"><button class="btn ink" data-a="close">Listo</button></div>`
      : `<div class="tilt">${T(INK, "wink")}<span style="font-size:22px;padding:0 20px">${askMsg || "Falta tu permiso para leer el movimiento"}</span></div><button class="btn" data-a="ask">${askMsg ? "Intentar de nuevo" : "Activar giro"}</button><div style="margin-top:16px"><button class="btn white sm" data-a="close">Jugar tocando</button></div>`);
    if (!on) return;
    let hold = 0;
    G.cb = k => { hold = performance.now() + 900; SND[k === "ok" ? "ok" : "skip"](); buzz(k === "ok" ? 80 : [40, 60, 40]); const b = $("#tl"); if (b) { b.style.background = k === "ok" ? GREEN : SUN; b.style.color = k === "ok" ? "#fff" : INK; b.innerHTML = T(k === "ok" ? SUN : INK, k === "ok" ? "yay" : "meh") + `<span>${k === "ok" ? "¡Acertada!" : "Paso"}</span>`; } };
    G.view = u => { const b = $("#tl"); if (b && performance.now() > hold && Math.abs(u) < .28 && b.dataset.s !== "" + hold) { b.dataset.s = "" + hold; b.style.background = MINT; b.style.color = INK; b.innerHTML = T(INK, "side") + "<span>Derecho</span>"; } };
  }
};

/* ---------- equipos y mazo ---------- */
function fixTeams(mix) {
  const ids = here().map(p => p.id), n = S.set.nt = Math.min(S.set.nt, Math.max(2, Math.floor(ids.length / 2)));
  const cur = S.teams.flat();
  if (!mix && S.teams.length === n && cur.length === ids.length && ids.every(i => cur.includes(i))) return;
  S.teams = Array.from({ length: n }, () => []); shuffle(ids).forEach((id, i) => S.teams[i % n].push(id));
}
const foto = (w, cls = "") => {
  const m = S.mine.find(x => x.w === w); if (m) return m.img ? `<img class="im own ${cls}" src="${m.img}" alt="">` : "";
  const f = FOTOS[slug(w)]; return f ? `<i class="im ${f.piso ? "gnd" : ""} ${cls}" style="background-image:url(hojas/${f.h}.webp);background-position:${f.i % 3 * 50}% ${(f.i / 3 | 0) * 50}%"></i>` : "";
};
const pre = {}; // hojas cargadas antes de jugar
const preload = () => picked().forEach(c => { for (const h in HOJAS) if (h.startsWith(c.id + "-") && !pre[h]) { pre[h] = new Image(); pre[h].src = `hojas/${h}.webp`; } });
let deck = [];
function draw1() {
  if (!deck.length) {
    let all = picked().flatMap(c => c.words.map(x => { const [w, h] = x.split("|"); return { w, h, c: c.id }; })).filter(x => !mimo() || actuable(x));
    let fresh = all.filter(x => !S.used[x.w]);
    if (!fresh.length) { all.forEach(x => delete S.used[x.w]); fresh = all; }
    // mezcla pareja entre categorías
    const by = {}; shuffle(fresh).forEach(x => (by[x.c] = by[x.c] || []).push(x));
    const ks = shuffle(Object.keys(by)); while (ks.some(k => by[k].length)) shuffle(ks).forEach(k => by[k].length && deck.push(by[k].pop()));
    deck.reverse();
  }
  const x = deck.pop(); S.used[x.w] = 1; return x;
}
function newGame() {
  deck = []; const g = here(), eq = S.set.mode === "equipos" && g.length >= 4, turns = [];
  if (eq) { const m = Math.max(...S.teams.map(t => t.length)); for (let r = 0; r < m * S.set.laps; r++) S.teams.forEach((t, i) => t.length && turns.push({ p: t[r % t.length], t: i, words: [] })); }
  else { const o = shuffle(g.map(p => p.id)); for (let l = 0; l < S.set.laps; l++) o.forEach(id => turns.push({ p: id, words: [] })); }
  S.game = { i: 0, turns }; preload(); go("turn");
}

/* ---------- turno ---------- */
let R = null;
function fitWord() {
  const w = $(".card .w", land); if (!w) return;
  const box = $(".card", land), tx = $(".card .tx", land), H = land.clientHeight, W = land.clientWidth;
  const img = $(".im", box), maxW = W * .86 - (img ? img.offsetWidth + W * .03 : 0), maxH = H * (box.classList.contains("tap") ? .5 : .62);
  tx.style.flex = "none"; tx.style.width = maxW + "px"; let s = H * .36;
  for (; s > 16; s *= .93) { w.style.fontSize = s + "px"; if (w.scrollWidth <= maxW + 1 && tx.offsetHeight <= maxH) break; }
}
const paint = c => { stage.style.setProperty("--bg", c.bg); stage.style.setProperty("--fg", c.ink); };
function ready() {
  wake(); bigScreen(); lockLand(); stayOn(true);
  R = { st: "wait", left: S.set.time * 1000, sensor: sensorOn(), since: 0 };
  stage.hidden = false; fitStage(); paint({ bg: MINT, ink: INK });
  land.innerHTML = `<div class="mid">${T(RED, "up", { arms: "hold", phone: GREEN })}<div><h2>${R.sensor ? "Celular a la frente" : "Pantalla hacia los demás"}</h2><p>${R.sensor ? "Échalo y ponlo derecho. Empieza solo cuando se quede quieto." : "Alguien toca la derecha si aciertas y la izquierda para pasar."}</p><button class="btn" data-a="count">Empezar ya</button></div></div>`;
  G.cb = null; G.view = null;
  if (R.sensor) { const me = R; setTimeout(() => { if (R === me) G.view = u => { if (!R || R.st !== "wait") return; const n = performance.now(); if (Math.abs(u) < .3) { R.since = R.since || n; if (n - R.since > 900) count(); } else R.since = 0; }; }, 900); }
}
function count() {
  if (!R || R.st !== "wait") return; R.st = "count"; G.view = null; const me = R; let n = 3;
  (function f() { if (R !== me) return; if (!n) { SND.go(); buzz(120); return play(); } land.innerHTML = `<div class="mid"><span class="num pop">${n}</span></div>`; SND.cuenta3(n); buzz(30); n--; setTimeout(f, 800); })();
}
function play() {
  R.st = "play"; R.t0 = performance.now(); R.sec = 99; G.armed = false; R.words = [];
  nextWord(); G.cb = answer; loop();
}
function nextWord() {
  const x = R.cur = draw1(), c = allCats().find(k => k.id === x.c), f = foto(x.w); paint(c);
  const hits = R.words.filter(w => w.s === "ok").length;
  land.innerHTML = `<div class="card ${f ? "ph" : ""} ${R.sensor ? "" : "tap"}">${f}<div class="tx"><div class="w">${esc(x.w)}</div>${x.h ? `<div class="h">${esc(x.h)}</div>` : ""}</div></div>
    ${R.sensor ? "" : `<div class="taps"><button data-a="paso"><span>Paso</span></button><button data-a="ok"><span>Acertada</span></button></div>`}
    <div class="hud"><button data-a="pause" aria-label="Pausa">${I(IC.pause)}</button><span class="tm"></span><span class="hits">${I(IC.ok, 28)}${hits}</span></div><div class="bar"></div>`;
  R.sec = 99; fitWord(); tick(); const n = R.words.length, e = $(".card", land); if (AN.si() && e) e.animate(n ? [{ translate: "0 46%", rotate: "3deg", opacity: 0 }, { translate: "0 0", rotate: "0deg", opacity: 1 }] : [{ scale: .7, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 260, easing: AN.SALE });
}
function answer(k) {
  if (!R || R.st !== "play" || R.busy) return; R.busy = true; const me = R;
  R.words.push({ w: R.cur.w, s: k }); SND[k === "ok" ? "ok" : "skip"](); buzz(k === "ok" ? 90 : [40, 60, 40]);
  const d = document.createElement("div"); d.className = "fb"; d.style.cssText = k === "ok" ? `--fbg:${GREEN};--ffg:#fff` : `--fbg:${SUN};--ffg:${INK}`;
  d.innerHTML = T(k === "ok" ? SUN : INK, k === "ok" ? "yay" : "meh", { arms: k === "ok" ? "up" : "" }) + `<span>${k === "ok" ? "¡Bien!" : "Paso"}</span>`;
  land.append(d); if (AN.si()) { d.animate([{ clipPath: `circle(0 at ${k === "ok" ? 75 : 25}% 60%)` }, { clipPath: "circle(120% at 50% 50%)" }], { duration: 220, easing: "ease-out" }); if (k === "ok") SND.en(120, "corcho"); } const t = performance.now();
  (function w() { if (R !== me || R.st === "over") return; if (R.st !== "play") return setTimeout(w, 100); if (performance.now() - t > 550 && (!R.sensor || G.armed)) { R.busy = false; nextWord(); } else setTimeout(w, 60); })();
}
const leftNow = () => R.st === "play" ? R.left - (performance.now() - R.t0) : R.left;
function tick() {
  const l = Math.max(0, leftNow()), s = Math.ceil(l / 1000), b = $(".bar", land), m = $(".tm", land);
  if (b) b.style.transform = `scaleX(${l / (S.set.time * 1000)})`;
  if (s !== R.sec) { if (m) m.textContent = s; if (R.sec !== 99 && s <= 10 && s > 0) SND.tick(s); R.sec = s; stage.classList.toggle("low", s <= 10); }
  return l;
}
function loop() { if (!R || R.st !== "play") return; if (tick() <= 0) return over(); requestAnimationFrame(loop); }
function over() {
  if (!R.busy) R.words.push({ w: R.cur.w, s: "no" }); R.st = "over"; G.cb = null; SND.tiempo(); buzz([200, 80, 300]); paint({ bg: RED, ink: "#fff" });
  land.innerHTML = `<div class="mid">${T(SUN, "yay", { arms: "up" })}<h2 style="font-size:24cqh">¡Tiempo!</h2></div>`;
  S.game.turns[S.game.i].words = R.words; S.scr = "result"; save(); const me = R;
  setTimeout(() => { if (R === me) { shut(); draw(); scrollTo(0, 0); } }, 1700);
}
const shut = () => { R = null; G.cb = G.view = null; stage.hidden = true; stage.classList.remove("low"); land.innerHTML = ""; unlock(); stayOn(false); };
function pause() {
  if (!R || R.st !== "play") return; R.left = leftNow(); R.st = "pause";
  const d = document.createElement("div"); d.className = "pause"; d.innerHTML = `<div class="mid">${T(MINT, "meh")}<div><h2 style="margin-bottom:6cqh">En pausa</h2><div class="row"><button class="btn sun" data-a="resume">Seguir</button><button class="btn white" data-a="leave">Salir</button></div></div></div>`; land.append(d);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

/* ---------- acciones ---------- */
const A = {
  home: () => { upara(); TJ.olvida(); S.game = S.ig = S.bg = S.xg = S.qg = S.vg = S.lg = S.bn = S.ug = null; stayOn(false); go("home"); }, sound: () => { S.set.sound = !S.set.sound; if (!S.set.sound) SND.calla(); save(); wake(); SND.ok(); draw(); },
  toggle: v => { const p = P(+v); p.on = !p.on; save(); draw(); },
  people: () => { SH.people(); $("#pname").focus(); }, mine: () => SH.mine(), how: () => SH.how(), tilt: () => { wake(); S.set.tap = false; SH.tilt(); }, close,
  charadas: () => { if (here().length < 2) { toast(S.players.length > 1 ? "Marca al menos 2 jugadores" : "Agrega al menos 2 jugadores"); if (S.players.length < 2) A.people(); return; } fixTeams(); go("setup"); },
  delp: v => { S.players = S.players.filter(p => p.id !== +v); save(); SH.people(); }, delw: v => { S.mine.splice(+v, 1); if (!S.mine.length) S.set.cats = S.set.cats.filter(c => c !== "mias"); save(); SH.mine(); },
  cat: (v, b) => { if (b.dataset.k === "icats") { const c = S.set.icats; S.set.icats = c.includes(v) ? c.filter(x => x !== v) : [...c, v]; return keep(); } if (mimo() && HABLA.includes(v)) return toast("Esa categoría solo se juega hablando"); const c = S.set.cats; S.set.cats = c.includes(v) ? c.filter(x => x !== v) : [...c, v]; keep(); },
  allcats: (v, b) => { if (b.dataset.k === "icats") { S.set.icats = ipicked().length === allCats().length ? [] : allCats().map(c => c.id); return keep(); } S.set.cats = picked().length === libres().length ? [] : libres().map(c => c.id); keep(); },
  set: (v, b) => { S.set[b.dataset.k] = JSON.parse(v); if (b.dataset.k === "nt") fixTeams(); save(); sheet.dataset.k === "tilt" ? SH.tilt() : keep(); },
  mix: () => { fixTeams(true); keep(); },
  move: (v, b) => { const i = +b.dataset.t, id = +v; S.teams[i] = S.teams[i].filter(x => x !== id); S.teams[(i + 1) % S.teams.length].push(id); keep(); },
  ask: (v, b) => { b.textContent = "Buscando el giro"; askSensor(); },
  start: () => {
    if (!picked().length) return toast("Elige al menos una categoría");
    if (S.set.mode === "equipos" && here().length >= 4 && S.teams.some(t => t.length < 2)) return toast("Cada equipo necesita al menos 2 jugadores");
    wake(); newGame();
  },
  ready, count, ok: () => answer("ok"), paso: () => answer("paso"), pause, resume: () => { $(".pause", land).remove(); R.st = "play"; R.t0 = performance.now(); loop(); },
  leave: () => { shut(); go("turn"); },
  quit: () => open("quit", "¿Terminar la partida?", `<p>Se perderán los puntos de esta partida.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="bye">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`),
  bye: () => { const im = S.scr[0] === "i"; clearInterval(ick); S.game = S.ig = null; S.scr = im ? "isetup" : "setup"; close(); },
  impostor: () => { const n = Math.max(3, here().length); if (enSala("impostor")) rwake(); S.set.imps = Math.min(maxImp(n), n >= 12 ? 3 : n >= 7 ? 2 : 1); go("isetup"); },
  isetup: () => { S.ig = null; go("isetup"); }, ihow: () => SH.ihow(), izero: () => { S.ipts = {}; keep(); },
  istart: () => { if (faltan3()) return; if (!ipicked().length) return toast("Elige al menos una categoría"); if (here().length < 3) return go("home"); wake(); bigScreen(); newImp(); },
  iseen: () => { const g = S.ig; if (++g.i < g.ord.length) go("ipass"); else { SND.go(); go("italk"); } },
  ihold: () => { S.ig.on = !S.ig.on; save(); draw(); }, ivote: () => go("ivote"),
  iback: () => { if (S.set.itime && S.ig.left <= 0) S.ig.left = 60000; S.ig.on = true; go("italk"); },
  ipick: v => { const g = S.ig, id = +v; app.innerHTML = `<div class="full" style="--bg:${INK};--fg:#fff"><div class="turn">${T(onInk(P(id)), "side", { arms: "up" })}<h1 class="big">${esc(P(id).name)}</h1><p class="te">era…</p></div></div>`; theme(INK); SND.redoble(1.45); AN.mueve(".turn>svg", Array.from({ length: 25 }, (_, i) => ({ translate: `${(i % 2 ? 1 : -1) * i * .32}px 0`, rotate: `${(i % 2 ? 1 : -1) * i * .16}deg` })), { d: 1480, e: "linear" }); AN.late(".turn .big", 0, 1.1, 1400);
    setTimeout(() => { if (S.ig !== g) return; g.last = id; g.out.push(id); const im = g.imp.filter(i => !g.out.includes(i)).length, ino = alive().length - im; const was = g.imp.includes(id);
      if (!was && im >= ino) { save(); return ifinish("impostor"); } SND.platillo(); SND.en(120, was ? "tachan" : "drama"); buzz(was ? 90 : [200, 80, 200]); go("ireveal"); was ? AN.chispas(AN.rect(".turn svg"), [SUN, MINT, "#fff"], { n: 18, at: 120 }) : AN.tiembla(".turn", 100, 9, 480); }, 1500); },
  iagain: () => { const g = S.ig; g.first = shuffle(alive())[0]; g.left = S.set.itime * 1000; g.on = true; go("italk"); },
  iend: v => ifinish(v),
  fix: v => { const w = S.game.turns[S.game.i].words[+v]; w.s = w.s === "ok" ? "paso" : "ok"; keep(); },
  next: () => { if (++S.game.i < S.game.turns.length) go("turn"); else { go("final"); wake(); gana(); } },
  again: () => { fixTeams(); newGame(); }
};
const keep = () => { save(); const y = scrollY; draw(); scrollTo(0, y); if (S.scr === "rroom" && sheet.dataset.k === "rset") rsets(); };
document.addEventListener("click", e => {
  if (e.target === sheet) return close();
  const b = e.target.closest("[data-a]"); if (!b || !A[b.dataset.a]) return; wake(); const c = SND.cuenta(); A[b.dataset.a](b.dataset.v, b); if (SND.cuenta() === c) SND.tap(); // todo botón responde
});
document.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target.dataset.f;
  if (f === "player") {
    const n = $("#pname").value.trim(); if (!n) return;
    if (S.players.some(p => p.name.toLowerCase() === n.toLowerCase())) return toast("Ese nombre ya está");
    S.players.push({ id: S.nid++, name: n, on: true, c: S.players.length ? (S.players[S.players.length - 1].c + 1) % AV.length : 0 }); save(); SH.people(); $("#pname").focus(); if (AN.si()) { const e = sheet.querySelector(".people>div:last-child"), t = e && e.querySelector("svg"); if (e) { e.scrollIntoView({ block: "nearest" }); e.animate([{ scale: .8, opacity: 0 }, { scale: 1.03, opacity: 1, offset: .6 }, { scale: 1 }], { duration: 300 }); } if (t) t.animate([{ translate: "0 -22px", rotate: "-20deg" }, { translate: "0 0", rotate: "8deg", offset: .6 }, { rotate: "0deg" }], { duration: 420, easing: "ease-in-out" }); }
  } else if (f === "word") {
    const n = $("#mword").value.trim(); if (!n) return toast("Escribe la palabra");
    if (allCats().some(c => c.words.some(w => w.split("|")[0].toLowerCase() === n.toLowerCase()))) return toast("Esa palabra ya está");
    S.mine.push({ w: n, img: newImg }); if (!S.set.cats.includes("mias")) S.set.cats.push("mias");
    if (!save()) { S.mine.pop(); toast("No queda espacio para más fotos"); } else newImg = "";
    SH.mine();
  }
});
document.addEventListener("change", async e => {
  if (e.target.id !== "mfile" || !e.target.files[0]) return; const w = $("#mword").value;
  try {
    const b = await createImageBitmap(e.target.files[0]), s = Math.min(b.width, b.height), c = document.createElement("canvas"); c.width = c.height = 360;
    c.getContext("2d").drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, 360, 360); newImg = c.toDataURL("image/jpeg", .72);
  } catch { toast("No se pudo abrir esa foto. Prueba con otra."); }
  SH.mine(); $("#mword").value = w;
});
const VOLVER = /Android/i.test(navigator.userAgent);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !VOLVER) { if (!sheet.hidden) close(); else pause(); }
  if (R && R.st === "play") { if (e.key === "ArrowUp" || e.key === "ArrowRight") answer("ok"); if (e.key === "ArrowDown" || e.key === "ArrowLeft") answer("paso"); }
});
document.addEventListener("contextmenu", e => e.target.tagName !== "INPUT" && !e.target.matches(".lfoto") && e.preventDefault());


/* ================= POKER ================= */
const FELT = "#0F6B4B";
S.pk = Object.assign({ cfg: { deck: "real", order: [], casa: null, sb: .1, pozo: 10, rounds: 0 }, g: null, undo: [], pre: null, picks: [], sel: [], direct: false, paid: {}, past: [] }, S.pk);
const K = S.pk; K.cfg.deck = K.cfg.deck || "real";
// En el poker contra la app se juega con fichas de mentira: la misma mesa, sin "S/". ki: "tienes" o "tiene", según a quién le habla
const FM = () => ["gmesa", "gfin"].includes(S.scr) && !!S.gm && S.gm.j === "pks", ki = (tu, el) => FM() ? tu : el, kapp = () => (S.set.kmodo || (here().length < 3 ? "app" : "real")) === "app";
const soles = n => FM() ? Math.round(n * 100).toLocaleString("es-PE") : (n < 0 ? "-" : "") + "S/ " + Math.abs(n).toLocaleString("es-PE", { minimumFractionDigits: Number.isInteger(PK.r2(n)) ? 0 : 2, maximumFractionDigits: 2 });
const plus = n => (n > 0 ? "+" : "") + soles(n);
const KG = () => FM() ? S.gm.g.t : S.scr === "rroom" ? RS.d && RS.d.g : K.g; // la partida que se está viendo: la de este celular o la de la sala
const kname = id => { const g = KG(); return esc(g && g.info[id] ? g.info[id].name : P(id).name); };
const kav = (id, face = "side") => T(AV[P(id).c % AV.length], face, { cls: "av" });
const snap = () => { K.undo.push(JSON.stringify(K.g)); if (K.undo.length > 60) K.undo.shift(); };
const SUIT = { h: "M12 21C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500c0 3.500-2 6.500-9 12.500z", d: "M12 2l7.500 10L12 22 4.500 12z", s: "M12 2c6 6 9 8.500 9 12a4.300 4.300 0 0 1-7.500 2.800L15 22H9l1.500-5.200A4.300 4.300 0 0 1 3 14c0-3.500 3-6 9-12z", c: "M12 2a4.600 4.600 0 0 1 4 6.900A4.600 4.600 0 1 1 13.500 16.500L15 22H9l1.500-5.500A4.600 4.600 0 1 1 8 8.900 4.600 4.600 0 0 1 12 2z" };
const cardF = x => { const s = x.at(-1), v = x.slice(0, -1), dim = v[0] === "-"; return `<span class="pc ${dim ? "dim" : ""}" style="color:${s === "h" || s === "d" ? RED : "#141A40"}"><b>${v.replace("-", "")}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${SUIT[s]}"/></svg></span>`; };
const HANDS = [["Escalera real", "Del 10 al as, del mismo palo", "10s Js Qs Ks As"], ["Escalera de color", "Cinco seguidas del mismo palo", "5h 6h 7h 8h 9h"], ["Póker", "Cuatro iguales", "9s 9h 9d 9c -Kh"], ["Full", "Un trío y un par", "As Ah Ad 3c 3h"], ["Color", "Cinco del mismo palo", "2c 5c 8c 10c Kc"], ["Escalera", "Cinco seguidas, de cualquier palo", "6h 7s 8d 9c 10h"], ["Trío", "Tres iguales", "7h 7d 7c -Qs -3h"], ["Doble par", "Dos pares", "Jh Js 5d 5c -8h"], ["Par", "Dos iguales", "Ah Ac -Kd -9s -4h"], ["Carta alta", "Nada de lo anterior: gana la más alta", "Kh -10c -8d -5s -2h"]];
const REY = ["¿Me compras un pan con chicharrón? No seas tacaño...", "Y ni esto te quita lo codo...", "¿Me pasas los números de tu tarjeta? Es para una tarea.", "Ojo, que hasta la Sunat te está siguiendo la pista.", "Invítate la próxima ronda, causa.", "¿Sale tonazo?", "214 llamadas perdidas de la SUNAT."];
const LOSER = ["Al menos aún te alcanza para el pasaje... ¿verdad?", "Tranquilo, la próxima ronda seguro sí ganas... (no, mentira).", "¿O sea que ya no me vas a devolver lo que me debes?", "Con esa suerte, mejor ni pruebes la lotería.", "¿Puedes dejar de ser burro... ¡POR SOLO 5 MINUTOS!?"];
const big = (c, cls = "") => cardF(c).replace('class="pc ', `class="pc ${cls} `);
const kturns = R => { const i = R.order.indexOf(R.cc); return [...R.order.slice(i), ...R.order.slice(0, i)]; }; // reparte empezando por la ciega chica
const kboard = R => R.cards.board.slice(0, [0, 3, 4, 5][R.street]);
const kmineHTML = id => { const R = K.g.round, h = R.cards.hole[id]; return `<div class="mine">${h.map(c => big(c, "xl")).join("")}</div><p class="now2">${BJ.now(h, kboard(R))}</p>`; };
const kshowMine = (h, on) => {
  const R = K.g.round, id = kturns(R)[R.pass]; h.classList.toggle("on", on); const old = $(".front", h); if (old) old.remove();
  if (!on) { $("#seen").style.visibility = "visible"; return; }
  buzz(20); const d = document.createElement("div"); d.className = "front"; d.innerHTML = `<h1 style="min-height:0">Tus cartas</h1>${kmineHTML(id)}`; h.append(d);
};
// ---- historial: cada partida con sus pagos, en el celular y respaldada en la cuenta
const CLK = "M12 7v5l3 3M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4";
setTimeout(() => kxp()); K.past.forEach(m => { m.key = m.key || "g" + Date.parse(m.at); m.upd = m.upd || Date.parse(m.at); m.paid = m.paid || {}; });
const kxp = () => K.past.forEach(m => (m.nets || []).forEach(x => { if (typeof x.id === "string") XP[x.id] = { name: x.name, c: x.c || 0 }; }));
const past = () => K.past.filter(m => !m.del).sort((a, b) => a.at < b.at ? 1 : -1), match = k => K.past.find(m => m.key === k && !m.del);
const mpays = m => PK.pays(m.nets, m.direct ? null : m.casa).map(p => ({ ...p, k: `${p.from}-${p.to}`, a: m.nets.find(x => x.id === p.from).name, b: m.nets.find(x => x.id === p.to).name }));
const pend = m => mpays(m).filter(p => !m.paid[p.k]), owed = () => past().reduce((a, m) => a + pend(m).length, 0);
const day = (m, o = { weekday: "long", day: "numeric", month: "long" }) => new Date(m.at).toLocaleDateString("es-PE", o), hour = m => new Date(m.at).toLocaleTimeString("es-PE", { hour: "numeric", minute: "2-digit" });
let cloud = null, cloudOk = false; const sending = {};
async function push(m) { if (!cloud) return; if (sending[m.key]) { sending[m.key] = 2; return; } sending[m.key] = 1; try { await cloud.db.doc(cloud.base + "/" + m.key).set(JSON.parse(JSON.stringify(m))); cloudOk = true; } catch { cloudOk = false; } const again = sending[m.key] === 2; delete sending[m.key]; if (again) push(m); }
const touch = m => { m.upd = Date.now(); save(); push(m); };
(async () => { // junta lo del celular con lo de la cuenta: gana lo más reciente
  try {
    if (!window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const base = "data/users/" + id, snap = await db.collection(base).get();
    if (snap.metadata && snap.metadata.fromCache) return; cloud = { db, base }; cloudOk = true; const got = {};
    snap.docs.forEach(d => { const m = JSON.parse(JSON.stringify(d.data())); if (!m || !m.key || !Array.isArray(m.nets)) return; got[m.key] = m.upd; const i = K.past.findIndex(x => x.key === m.key); if (i < 0) K.past.push(m); else if (m.upd > K.past[i].upd) K.past[i] = m; });
    save(); K.past.forEach(m => { if (!(got[m.key] >= m.upd)) push(m); }); if (["home", "khist", "kgame"].includes(S.scr) && !sheet.dataset.k) keep();
  } catch { }
})();
// Paso del deslizable según lo que se juega (regla de La Mesa); con montos chicos, de 10 en 10 céntimos si todo se puede pagar con monedas
const kgrid = g => g.sb >= 5 && g.pozo >= 50 ? 1 : g.sb >= .5 && g.pozo >= 5 ? .1 : [g.sb, g.pozo].every(v => Math.round(v * 100) % 10 === 0) ? .1 : .01;
const AY = ["Te ganaron los nervios.", "La valentía también se entrena.", "Esas cartas todavía te están esperando.", "Tranquilo, nadie se dio cuenta... hasta ahora.", "Mejor ni mires el bote.", "Tus cartas creían más en ti que tú."];
// Sus 2 cartas y las de la mesa que le sirvieron; en amarillo, las que forman la mano
const kcombo = (h, X, tu) => { const mesa = X.board.filter(c => h.five.includes(c)), one = c => cardF(c).replace('class="pc ', `class="pc ${h.core.includes(c) ? "hot" : h.five.includes(c) ? "" : "off"} `); return `<div class="combo"><div><small>${tu ? "Tuyas" : "Suyas"}</small><div>${h.hole.map(one).join("")}</div></div><div><small>De la mesa</small><div>${mesa.map(one).join("")}</div></div></div>`; };
const numPick = (k, arr, lab, last) => `<div><span class="lb">${lab}</span><div class="seg">${arr.map(v => `<button data-a="kset" data-k="${k}" data-v="${v}" aria-pressed="${K.cfg[k] === v}">${v ? (k === "rounds" ? v : soles(v)) : "Sin límite"}</button>`).join("")}</div>
  <label class="other"><span>${last}</span><input aria-label="Otro monto" type="number" inputmode="decimal" min="0" step="any" id="k_${k}" data-kn="${k}" value="${arr.includes(K.cfg[k]) ? "" : K.cfg[k]}" placeholder="Otro"></label></div>`;

Object.assign(SCR, {
  ksetup() {
    const ids = here().map(p => p.id), c = K.cfg; c.order = [...c.order.filter(i => ids.includes(i)), ...ids.filter(i => !c.order.includes(i))]; if (!ids.includes(c.casa)) c.casa = c.order[0];
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Poker</h1></div>
      ${helpBtn("khow", `<button class="btn white sm" data-a="khist">${I(CLK, 24)}Historial</button>`)}${modoSeg("poker", kapp() ? "Juegas contra la app, con fichas de mentira." : "Lleva turnos, apuestas y cuentas.")}
      ${enSala("poker") ? "" : `<section class="sec opts"><div><span class="lb">Se juega</span><div class="seg">${[["app", "Contra la app"], ["real", "Entre nosotros"]].map(([v, t]) => `<button data-a="kmodo" data-v="${v}" aria-pressed="${kapp() === (v === "app")}">${t}</button>`).join("")}</div><p style="margin-top:9px">${kapp() ? "Para practicar o pasar el rato. No va al historial ni a las cuentas." : "Entre ustedes. Al terminar, las cuentas van al historial."}</p></div>${kapp() ? TJ.pokerApp() : ""}</section>`}
      ${enSala("poker") ? rpanel("poker", "poker", `<section class="sec opts">${RJ.poker.conf(rcget("poker"), "rcs0")}</section>`) : kapp() ? `<div class="foot"><button class="btn" data-a="gstart">Repartir</button></div>` : `<section class="sec"><h2>¿Con qué cartas juegan?</h2><div class="modes">${[["real", "Cartas reales", "Ustedes reparten", `<div class="fan">${["As", "Kh"].map(x => cardF(x)).join("")}</div>`], ["cel", "En el celular", "La app reparte", `<div class="cel"><div>${["Ah", "As"].map(x => cardF(x)).join("")}</div></div>`]].map(m => `<button data-a="kdeck" data-v="${m[0]}" aria-pressed="${c.deck === m[0]}"><b>${m[1]}</b><span>${m[2]}</span><i>${m[3]}</i></button>`).join("")}</div>
        <p style="margin-top:12px">${c.deck === "cel" ? "Baraja completa de 52 cartas. El celular pasa de mano en mano para que cada uno vea las suyas en secreto, y al final la app dice quién ganó." : "La app lleva turnos, apuestas, botes y cuentas."}</p></section>
      <section class="sec"><h2>Orden en la mesa</h2><p style="margin:-6px 0 12px">Como están sentados, hacia la izquierda.</p>
        <div class="seats">${c.order.map((id, i) => `<div data-fl="s:o${id}">${kav(id)}<span>${esc(P(id).name)}</span><button data-a="kmove" data-v="${i}" data-d="-1" aria-label="Subir" ${i ? "" : "disabled"}>${I("M6 15l6-6 6 6", 24)}</button><button data-a="kmove" data-v="${i}" data-d="1" aria-label="Bajar" ${i < c.order.length - 1 ? "" : "disabled"}>${I("M6 9l6 6 6-6", 24)}</button></div>`).join("")}</div></section>
      <section class="sec"><h2>La Casa</h2><p style="margin:-6px 0 12px">Al final cobra y reparte el dinero de todos.</p><div class="chips">${c.order.map(id => `<button class="chip" data-a="kcasa" data-v="${id}" aria-pressed="${c.casa === id}">${kav(id)}<span>${esc(P(id).name)}</span></button>`).join("")}</div></section>
      <section class="sec opts">${numPick("pozo", [5, 10, 20, 50], "Con cuánto empieza cada uno", "Otro monto")}${numPick("sb", [.1, .2, .5, 1], "Ciega chica", `La grande será ${soles(PK.r2(c.sb * 2))}`)}${numPick("rounds", [5, 10, 20, 0], "Rondas", "Otra cantidad")}</section>
      
      <div class="foot"><button class="btn" data-a="kstart">${pide3("Empezar partida")}</button></div>`}</div>`;
  },
  kpass() {
    const R = K.g.round, L = kturns(R), id = L[R.pass], bg = AV[P(id).c % AV.length], fg = lightBg(bg) ? INK : "#fff"; theme(bg); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="kstop" aria-label="Detener">${I(IC.x)}</button><b style="flex:1;font-size:19px">Ronda ${R.n}</b><b>${R.pass + 1} de ${L.length}</b></div>
      <div class="secret" id="hold" role="button" tabindex="0" aria-label="Mantén presionado para ver tus cartas"><div class="back"><div class="mine flip">${[0, 1].map(() => `<i class="dorso">${T(SUN, "side")}</i>`).join("")}</div><h1 class="big">${kname(id)}</h1><p>Mantén presionado aquí para ver tus 2 cartas. Que nadie más mire.</p></div></div>
      <div style="padding-top:16px"><button class="btn ${bg === SUN ? "ink" : "sun"}" id="seen" data-a="kseen" style="visibility:hidden">${R.pass + 1 < L.length ? `Pasar a ${kname(L[R.pass + 1])}` : "Empezar las apuestas"}</button></div></div>`;
  },
  ktable() {
    const g = K.g, V = !!g.virtual, R = g.round, end = PK.done(g), shut = PK.closed(g), up = [0, 3, 4, 5][R.street]; theme(FELT); stayOn(true);
    let panel;
    if (!end) {
      const o = PK.options(g), f = g.info[o.id];
      panel = `<div class="who">${kav(o.id)}<div><b>Le toca a ${kname(o.id)}</b><span>Tiene ${soles(f.stack)}${o.need > 0 ? `, le falta poner ${soles(o.need)}` : ""}</span></div></div>
        <div class="acts">${o.check ? `<button class="btn sm ok" data-a="kact" data-v="call">Pasar</button>` : o.call ? `<button class="btn sm ok" data-a="kact" data-v="call">${f.stack === o.need ? "All-in" : "Pagar"} ${soles(o.need)}</button>` : ""}${o.raise ? `<button class="btn sm sun" data-a="kraise">Subir</button>` : ""}${o.call && f.stack === o.need ? "" : `<button class="btn sm ink" data-a="kallin">All-in</button>`}<button class="btn sm" data-a="kact" data-v="fold">Retirarse</button></div>`;
    } else if (PK.inHand(g).length < 2) panel = `<p class="say">Todos se retiraron menos <b>${kname(PK.inHand(g)[0])}</b>.</p><button class="btn sun" data-a="kshow">Llevarse el bote</button>`;
    else if (V) panel = R.street === 3 ? `<p class="say">Se cerraron las apuestas.</p><button class="btn sun" data-a="kshow">Mostrar las cartas</button>` : `<p class="say">${shut ? "Nadie más puede apostar. Faltan cartas por voltear." : "Todos hablaron."}</p><button class="btn sun" data-a="kstreet">Voltear ${["3 cartas", "la cuarta carta", "la última carta"][R.street]}</button>`;
    else if (shut || R.street === 3) panel = `<p class="say">${R.street < 3 ? `Nadie más puede apostar. Completen las 5 cartas de la mesa y muestren las suyas.` : "Se cerraron las apuestas. Muestren sus cartas."}</p><button class="btn sun" data-a="kshow">¿Quién ganó?</button>`;
    else panel = `<p class="say">${["Volteen <b>3 cartas</b> en la mesa.", "Volteen <b>la cuarta carta</b>.", "Volteen <b>la última carta</b>."][R.street]}</p><button class="btn sun" data-a="kstreet">Listo, ya están</button>`;
    const at = R.order.indexOf(R.turn), rot = at < 0 || end ? R.order : [...R.order.slice(at), ...R.order.slice(0, at)]; // el del turno siempre arriba
    const fresh = R.street === 0 && !K.undo.length;
    app.innerHTML = `<div class="full ktab" style="--bg:${FELT};--fg:#fff">
      <div class="top"><button class="ico dk" data-a="kstop" aria-label="Detener">${I(IC.x)}</button><b style="flex:1;font-size:19px">Ronda ${R.n}${g.rounds ? " de " + g.rounds : ""}</b><button class="ico dk" data-a="kundo" aria-label="Deshacer" ${K.undo.length ? "" : "disabled"}>${I("M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4")}</button><button class="ico dk" data-a="khands" aria-label="Qué mano gana">${I("M5 7l8-3 5 13-8 3zM13 4l6 1-1 9")}</button></div>
      <div class="felt"><div class="potn"><span>Bote</span><b>${soles(PK.pot(g))}</b></div><div class="board ${V ? "v" : ""}" aria-label="${up} cartas en la mesa">${[0, 1, 2, 3, 4].map(i => V && i < up ? big(R.cards.board[i]) : `<i class="${i < up ? "up" : ""}">${i < up ? T(i % 2 ? RED : INK, "side") : ""}</i>`).join("")}</div><p>${fresh && V ? "Las ciegas ya están puestas" : fresh ? `Reparte <b>${kname(R.dealer)}</b>: 2 cartas a cada uno` : PK.STREETS[R.street]}</p>${V ? `<button class="see" data-a="ksee">${I("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", 24)}Ver mis cartas</button>` : ""}</div>
      <div class="rows">${rot.map(id => { const p = R.p[id], f = g.info[id]; return `<div data-q="${id}" data-fl="s:k${id}" class="${p.fold ? "out" : ""} ${id === R.turn && !end ? "now" : ""}">${kav(id, p.fold ? "meh" : "side")}<div class="nm"><b>${kname(id)}</b><span>${[id === R.dealer && (V ? "Botón" : "Reparte"), id === R.cc && "Ciega chica", id === R.cg && "Ciega grande", p.fold && "Se retiró", p.allin && !p.fold && "All-in"].filter(Boolean).join(", ").replace(/, S/, ", s")}</span></div>${p.bet ? `<em>${soles(p.bet)}</em>` : ""}<strong>${soles(f.stack)}</strong></div>`; }).join("")}</div>
      <div class="kpanel">${panel}</div></div>`;
    K.flip = null; scrollTo(0, 0); kmueve(g, "uno", up);
  },
  kwin() {
    const g = K.g, r = PK.resolve(g, K.picks).ask; if (!r) return kfinish(); theme(SUN);
    const nm = r.of > 1 ? (r.i ? `Bote aparte de ${soles(r.amt)}` : `Bote principal de ${soles(r.amt)}`) : `Se juegan ${soles(r.amt)}`;
    app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}"><div class="top"><button class="ico" data-a="kback" aria-label="Volver a la mesa">${I(IC.back)}</button><h1>¿Quién ganó?</h1><button class="ico" data-a="khands" aria-label="Qué mano gana">${I("M5 7l8-3 5 13-8 3zM13 4l6 1-1 9")}</button></div>
      <h2 style="font-size:26px;margin-top:20px">${nm}</h2><p style="margin:6px 0 18px">${r.i ? "El ganador anterior no llegaba a este bote. ¿Quién tiene la mejor mano entre ellos?" : "Si hubo empate, marca a todos los que empataron."}</p>
      <div class="vote">${r.elig.map(id => `<button data-a="ksel" data-v="${id}" aria-pressed="${K.sel.includes(id)}" style="--bg:#fff;--fg:${INK}">${kav(id, K.sel.includes(id) ? "yay" : "side")}<b>${kname(id)}</b></button>`).join("")}</div>
      <div style="margin-top:auto;padding-top:20px"><button class="btn" data-a="kpick" aria-disabled="${!K.sel.length}">${K.sel.length > 1 ? `Repartir entre ${K.sel.length}` : K.sel.length ? `Ganó ${kname(K.sel[0])}` : "Toca al ganador"}</button></div></div>`;
  },
  kres() {
    const g = K.g, X = g.res.show; theme(FON);
    app.innerHTML = `<div class="full" style="--bg:${FON};--fg:${INK}">${kresIn(g)}
      <div class="${X && X.rank ? "stick" : ""}" style="margin-top:auto;padding-top:20px;display:grid;gap:16px"><button class="btn" data-a="kbreak">Continuar</button>${g.virtual ? "" : `<button class="link" data-a="kundo">Me equivoqué, corregir</button>`}</div></div>`;
  },
  kbreak() {
    const g = K.g, act = PK.active(g), lim = g.rounds && g.n >= g.rounds, broke = act.filter(id => !g.info[id].stack), gone = g.seating.filter(id => g.info[id].retired);
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Ir al inicio">${I(IC.home)}</button><h1>${lim ? `¡Llegaron a la ronda ${g.rounds}!` : `Terminó la ronda ${g.n}`}</h1><button class="ico" data-a="khands" aria-label="Qué mano gana">${I("M5 7l8-3 5 13-8 3zM13 4l6 1-1 9")}</button></div>
      <p style="margin:8px 0 16px">${broke.length ? `${broke.map(kname).join(" y ")} se quedó sin dinero. Toca su nombre para sumarle o retirarlo.` : "Toca a alguien para sumarle dinero o retirarlo de la mesa."}</p>
      <div class="rows lt tap">${act.map(id => `<button data-a="kman" data-v="${id}" class="${g.info[id].stack ? "" : "broke"}">${kav(id, g.info[id].stack ? "side" : "meh")}<span class="nm"><b>${kname(id)}</b><span>${ganadas(g.info[id].won)}${g.casa === id ? ", es La Casa" : ""}</span></span><strong>${soles(g.info[id].stack)}</strong></button>`).join("")}</div>
      ${gone.length ? `<h2 style="font-size:20px;margin:20px 0 10px">Fuera de la mesa</h2><div class="rows lt tap">${gone.map(id => `<button data-a="kman" data-v="${id}">${kav(id, "meh")}<span class="nm"><b>${kname(id)}</b></span><strong>${soles(g.info[id].stack)}</strong></button>`).join("")}</div>` : ""}
      <div style="margin-top:16px"><button class="btn white sm" data-a="kadd">${I(IC.plus, 22)}Se sumó alguien</button></div>
      <div class="foot" style="display:grid;gap:14px">${lim ? `<button class="btn" data-a="kend">Terminar y sacar cuentas</button><div class="row"><button class="btn white sm" data-a="kmore" data-v="5">5 rondas más</button><button class="btn white sm" data-a="kmore" data-v="0">Sin límite</button></div>` : `<button class="btn" data-a="kdeal" aria-disabled="${!!broke.length || act.length < 3}">Repartir ronda ${g.n + 1}</button><button class="btn white sm" data-a="kend">Terminar y sacar cuentas</button>`}</div></div>`;
  },
  kend() {
    const g = K.g, N = PK.nets(g).sort((a, b) => b.net - a.net), pay = PK.pays(N, K.direct ? null : g.casa); theme(FON); stayOn(false);
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="kbreak" aria-label="Volver a la mesa">${I(IC.back)}</button><h1>Las cuentas</h1></div>
      <section class="sec" style="margin-top:16px"><div class="seg"><button data-a="kdir" data-v="0" aria-pressed="${!K.direct}">Por La Casa</button><button data-a="kdir" data-v="1" aria-pressed="${K.direct}">Pagos directos</button></div><p style="margin-top:10px">${K.direct ? "La menor cantidad de pagos entre todos." : `${kname(g.casa)} es La Casa: primero cobra y luego reparte.`} Marca cada pago cuando se haga. Lo que falte queda en el historial.</p></section>
      <ul class="list" style="margin-top:14px">${pay.map(p => { const k = `${p.from}-${p.to}`; return `<li class="${K.paid[k] ? "ok" : ""}"><button data-a="kpaid" data-v="${k}"><i class="st">${K.paid[k] ? I(IC.ok, 24, "#fff") : ""}</i><span>${kname(p.from)} le paga a ${kname(p.to)}</span><b style="font-size:22px;white-space:nowrap">${soles(p.amt)}</b></button></li>`; }).join("") || `<li><button><span>Nadie le debe a nadie.</span></button></li>`}</ul>
      <h2 style="font-size:22px;margin:12px 0 12px">Cómo le fue a cada uno</h2><div class="rows lt">${N.map((x, i) => `<div>${kav(x.id, i ? (x.net < 0 ? "meh" : "side") : "yay")}<div class="nm"><b>${kname(x.id)}</b><span>${x.won} de ${x.played} rondas ganadas</span></div><strong class="${x.net > 0 ? "pos" : x.net < 0 ? "neg" : ""}">${plus(x.net)}</strong></div>`).join("")}</div>
      <div class="foot"><button class="btn" data-a="ksave">Guardar y terminar</button></div></div>`;
  },
  khist() {
    const L = past(), by = {}; L.forEach(m => m.nets.forEach(x => { const k = x.name.trim().toLowerCase(), o = by[k] = by[k] || { id: x.id, name: x.name, net: 0, won: 0, n: 0 }; o.net = PK.r2(o.net + x.net); o.won += x.won; o.n++; }));
    const R = Object.values(by).sort((a, b) => b.net - a.net), jk = (a, s) => a[(L.length + s) % a.length], n = owed(); theme(FON);
    app.innerHTML = `<div class="scr" style="padding-bottom:30px"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Historial</h1></div>
      ${L.length ? `<p style="margin-top:12px">${n ? `${n === 1 ? "Falta 1 pago" : `Faltan ${n} pagos`}. Toca una partida para ver quién le debe a quién.` : "Todo está pagado."}</p>
      <div class="rows lt tap">${L.map(m => { const p = pend(m).length; return `<button data-a="kgame" data-v="${m.key}"><span class="nm"><b>${day(m, { weekday: "long", day: "numeric" })} ${day(m, { month: "short" }).replace(".", "")}</b><span>${hour(m)}, ${m.n} ${m.n === 1 ? "ronda" : "rondas"}</span></span><strong class="tag ${p ? "due" : ""}">${p ? (p === 1 ? "Falta 1" : `Faltan ${p}`) : "Pagado"}</strong>${I("M9 5l7 7-7 7")}</button>`; }).join("")}</div>
      <div class="kings"><div style="--bg:${SUN};--fg:${INK}">${T(AV[P(R[0].id).c % AV.length] === SUN ? INK : AV[P(R[0].id).c % AV.length], "yay", { hat: "mias" })}<div><span>Rey del poker</span><b>${esc(R[0].name)}</b><em>${plus(R[0].net)}</em><p>“${jk(REY, 0)}”</p></div></div>${R.length > 1 ? `<div style="--bg:${INK};--fg:#fff">${T(onInk(P(R.at(-1).id)), "meh")}<div><span>Loser total</span><b>${esc(R.at(-1).name)}</b><em>${plus(R.at(-1).net)}</em><p>“${jk(LOSER, 1)}”</p></div></div>` : ""}</div>
      <section class="sec"><h2>Ranking</h2><div class="rows lt">${R.map(x => `<div>${kav(x.id)}<div class="nm"><b>${esc(x.name)}</b><span>${x.n} ${x.n === 1 ? "partida" : "partidas"}, ${ganadas(x.won)}</span></div><strong class="${x.net > 0 ? "pos" : x.net < 0 ? "neg" : ""}">${plus(x.net)}</strong></div>`).join("")}</div></section>
      <p style="margin-top:18px">${cloudOk ? "Respaldado en tu cuenta de Claude." : "Guardado solo en este celular por ahora."}</p>` : `<div class="turn" style="margin-top:12vh">${T(GREEN, "side", { hat: "poker", arms: "wave" })}<h2 style="font-size:28px;margin-top:18px">Aún no hay partidas</h2><p style="margin:8px 0 22px">Cuando terminen la primera, aquí verán quién ganó y quién le debe a quién.</p><button class="btn" data-a="poker">Jugar poker</button></div>`}</div>`;
  },
  kgame() {
    const m = match(K.open); if (!m) return go("khist"); theme(FON);
    const all = mpays(m), N = [...m.nets].sort((a, b) => b.net - a.net), who = N.find(x => x.id === K.who), list = who ? all.filter(p => p.from === who.id || p.to === who.id) : all, left = list.filter(p => !m.paid[p.k]);
    const sum = f => soles(left.filter(f).reduce((a, p) => PK.r2(a + p.amt), 0)), pays = who && left.some(p => p.from === who.id), gets = who && left.some(p => p.to === who.id);
    app.innerHTML = `<div class="scr" style="padding-bottom:30px"><div class="top"><button class="ico" data-a="khist" aria-label="Volver al historial">${I(IC.back)}</button><h1 class="cap">${day(m)}</h1></div>
      <p style="margin-top:10px">${hour(m)}, ${m.n} ${m.n === 1 ? "ronda" : "rondas"}${m.pozo ? `, ${soles(m.pozo)} por persona` : ""}. ${m.direct ? "Con pagos directos." : `La Casa: ${esc((m.nets.find(x => x.id === m.casa) || {}).name || "")}.`}</p>
      <section class="sec"><h2>¿Quién pregunta?</h2><div class="chips">${N.map(x => `<button class="chip" data-a="kwho" data-v="${x.id}" aria-pressed="${K.who === x.id}">${kav(x.id)}<span>${esc(x.name)}</span></button>`).join("")}</div></section>
      ${who ? `<div class="answer">${kav(who.id, pays ? "meh" : "yay")}<b>${pays ? `${esc(who.name)} debe ${sum(p => p.from === who.id)}` : ""}${pays && gets ? "<br>" : ""}${gets ? `A ${esc(who.name)} le deben ${sum(p => p.to === who.id)}` : ""}${!pays && !gets ? `${esc(who.name)} está al día` : ""}</b></div>` : ""}
      <h2 style="font-size:22px;margin:22px 0 4px">${who ? `Pagos de ${esc(who.name)}` : "Quién le paga a quién"}</h2><p style="margin-bottom:10px">Toca un pago cuando se haga.</p>
      <ul class="list" style="margin-top:0">${list.map(p => `<li class="${m.paid[p.k] ? "ok" : ""}"><button data-a="kdone" data-v="${p.k}" aria-pressed="${!!m.paid[p.k]}"><i class="st">${m.paid[p.k] ? I(IC.ok, 24, "#fff") : ""}</i><span>${esc(p.a)} le paga a ${esc(p.b)}</span><b style="font-size:22px;white-space:nowrap">${soles(p.amt)}</b></button></li>`).join("") || `<li><button><span>No debe ni le deben nada.</span></button></li>`}</ul>
      <button class="btn sun" data-a="kshare">Enviar las cuentas</button>
      <h2 style="font-size:22px;margin:26px 0 12px">Cómo le fue a cada uno</h2><div class="rows lt">${N.map(x => `<div>${kav(x.id, x.net < 0 ? "meh" : "side")}<div class="nm"><b>${esc(x.name)}</b><span>${x.won} de ${x.played} rondas ganadas</span></div><strong class="${x.net > 0 ? "pos" : x.net < 0 ? "neg" : ""}">${plus(x.net)}</strong></div>`).join("")}</div>
      <div style="margin:22px 0;text-align:center"><button class="link" data-a="kask2">Borrar esta partida</button></div>
      <div class="ends3"><button class="btn" data-a="poker">${K.g ? "Volver a la partida" : "Nueva partida"}</button><div><button class="btn white sm" data-a="khist">Historial</button><button class="btn white sm" data-a="home">${I(IC.home, 24)}Inicio</button></div></div></div>`;
  }
});
function kresIn(g, yo) { // resultado de una ronda: ganador, mano y cartas de cada uno
    const r = g.res, w = r.winners, one = w.length === 1, X = r.show;
    const side = X ? r.pots.slice(1).filter(q => q.elig.length > 1 && q.w.join() !== w.join()) : [];
    return `<div class="turn" style="flex:none"><div class="pop">${T(AV[P(w[0]).c % AV.length], "yay", { arms: "up", hat: "mias" })}</div><h1 class="big" style="font-size:clamp(34px,10vw,50px)">${one ? w[0] === yo ? "¡Ganaste!" : `¡Ganó ${kname(w[0])}!` : "¡Empate!"}</h1>
      <p class="te">${one ? `${w[0] === yo ? "Te llevas" : "Se lleva"} ${soles(kwon(r))}` : w.map(kname).join(" y ") + " se reparten el bote"}</p>${X ? `<div class="wincards">${X.early ? `<b>Todos los demás se retiraron</b><p style="margin:4px 0 10px">${X.up < 5 ? "Así habría quedado la mesa:" : "Así quedó la mesa:"}</p><div class="pcs">${X.board.map((c, i) => big(c, i < X.up ? "" : "ghost")).join("")}</div>` : `<b>${X.name}</b><div class="pcs">${X.five.map(cardF).join("")}</div>${X.tie ? `<p>Decidió la carta más alta: ${X.tie}.</p>` : ""}`}</div>` : ""}${side.map(q => `<p>Bote aparte de ${soles(q.amt)}: ${q.w.map(kname).join(" y ")}.</p>`).join("")}</div>
      ${X && X.rank ? `<h2 style="font-size:22px;margin-top:22px">La mejor mano de cada uno</h2><p style="margin-bottom:4px">En amarillo, las cartas que la forman.</p>` : ""}<div class="rows lt ${X && X.rank ? "full5" : ""}">${(X && X.rank ? X.rank.map(id => r.rows.find(x => x.id === id)) : [...r.rows].sort((a, b) => b.net - a.net)).map(x => { const h = X && X.rank && X.hands[x.id], won = w.includes(x.id); return `<div class="${won && h ? "won" : ""}"><div class="line">${kav(x.id, won ? "yay" : h && h.could ? "meh" : "side")}<div class="nm"><b>${kname(x.id)}</b><span>${h ? `${h.name}${x.fold ? x.id === yo ? ", te retiraste" : ", se retiró" : ""}` : `${x.id === yo ? "Te queda" : "Le queda"} ${soles(x.stack)}${x.fold ? x.id === yo ? ", te retiraste" : ", se retiró" : ""}`}</span></div><strong class="${x.net > 0 ? "pos" : x.net < 0 ? "neg" : ""}">${plus(x.net)}</strong></div>${h ? kcombo(h, X, x.id === yo) + (h.could ? `<div class="could"><b>¡${yo && x.id !== yo ? "Pudo" : "Pudiste"} haber ${h.could}!</b>${yo && x.id !== yo ? "" : `<span>${AY[(r.n + (parseInt(x.id, 16) || 0)) % AY.length]}</span>`}</div>` : "") + `<span class="left">${x.id === yo ? "Te queda" : "Le queda"} ${soles(x.stack)}</span>` : ""}</div>`; }).join("")}</div>`;
}
function kfinish() { snap(); PK.settle(K.g, K.picks); K.picks = []; K.sel = []; go("kres"); SND.caja(); gana(.6); }
function kdeal() { K.pre = JSON.stringify(K.g); K.undo = []; K.picks = []; K.sel = []; PK.deal(K.g); const R = K.g.round; if (K.g.virtual) { R.cards = BJ.deal(kturns(R)); R.pass = 0; } SND.baraja(); go(K.g.virtual ? "kpass" : "ktable"); }
// Con baraja virtual la app compara las manos, bote por bote, y guarda la mejor combinación de cada uno (también de quien se retiró)
function kauto() {
  const g = K.g, R = g.round, live = PK.inHand(g), C = R.cards, picks = []; let q;
  const B = {}; R.order.forEach(id => B[id] = BJ.best([...C.hole[id], ...C.board]));
  while ((q = PK.resolve(g, picks).ask)) picks.push(BJ.winners(q.elig, C.hole, C.board));
  const W = BJ.winners(live, C.hole, C.board), top = B[W[0]], rest = live.filter(i => !W.includes(i)).map(i => B[i].v).sort(BJ.cmp).at(-1);
  const show = { early: live.length < 2, board: C.board, up: [0, 3, 4, 5][R.street], name: BJ.name(top.v), five: top.cards, tie: rest ? BJ.tiebreak(top.v, rest) : "", hands: {} };
  R.order.forEach(id => { const b = B[id], d = BJ.cmp(b.v, top.v); show.hands[id] = { hole: C.hole[id], five: b.cards, core: BJ.core(b), name: BJ.name(b.v), could: live.includes(id) || d < 0 ? "" : d ? "ganado" : "empatado" }; });
  show.rank = [...R.order].sort((a, b) => W.includes(b) - W.includes(a) || live.includes(b) - live.includes(a) || BJ.cmp(B[b].v, B[a].v));
  K.picks = picks; kfinish(); g.res.show = show; save(); draw();
}
// Lo que cambió en la mesa de poker desde la última vez: fichas al bote, cartas que se voltean, manos que se botan
const DORSO = `<span class="dorso">${T(SUN, "side")}</span>`, FICHA = (c = RED) => `<svg class="fvu" viewBox="0 0 100 100"><circle cx="50" cy="54" r="45" fill="rgba(15,23,68,.55)"/><circle cx="50" cy="48" r="45" fill="${c}"/><circle cx="50" cy="48" r="37" fill="none" stroke="#fff" stroke-width="11" stroke-dasharray="15 14"/><circle cx="50" cy="48" r="24" fill="#fff"/></svg>`, mini = (r, w, h = w) => r && { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h };
const monedas = (de, a, n, at = 0, C = [RED, BLUE, SUN, GREEN]) => { let t = 0; if (de && a) for (let i = 0; i < n; i++) t = AN.vuela({ h: FICHA(C[i % C.length]), de: mini(de, 24), a: mini({ left: a.left + (i % 3 - 1) * 9, top: a.top + (i % 2) * 6, width: a.width, height: a.height }, 24), at: at + i * 55, d: 380, giro: 180, meng: 1 }); return t; };
let KP = null; function kmueve(g, sala, up, yo) {
  const R = g.round; if (!R) return KP = null; const a = KP, z = KP = { k: `${sala}|${R.n}`, st: R.street, up, pot: Math.round(PK.pot(g) * 100), b: Object.fromEntries(R.order.map(i => [i, [R.p[i].bet || 0, !!R.p[i].fold, !!R.p[i].allin]])) }; if (!AN.si()) return; const q = i => AN.rect(`[data-q="${i}"] .av`) || i === yo && AN.rect(".pcs2"), bo = AN.rect(".potn b"), fe = AN.rect(".board"); if (!bo || !fe) return;
  if (!a || a.k !== z.k) { if (R.street) return; const n = R.order.length; let t = 120; if (g.virtual || yo != null) R.order.forEach((i, k) => [0, 1].forEach(c => { if (q(i)) t = AN.vuela({ h: DORSO, de: mini(fe, 34, 48), a: mini(q(i), 26, 37), at: (c * n + k) * Math.min(80, 760 / n), d: 300, giro: 200, llega: c * 14 - 7, meng: 1 }) - 120; })); R.order.forEach(i => z.b[i][0] && monedas(q(i), bo, 2, t)); SND.en(t + 200, "fichas", 3); return; }
  let at = 0; R.order.forEach(i => { const [b, f, t] = z.b[i], [b0, f0, t0] = a.b[i] || [0, false, false]; if (t && !t0) { SND.en(260, "latido"); SND.en(860, "latido"); AN.late(`[data-q="${i}"]`, 60, 1.05, 520); AN.tiembla(".potn", 380, 5); } if (b > (a.st === z.st ? b0 : 0) + .001) at = Math.max(at, monedas(q(i), bo, Math.min(5, 1 + Math.ceil((b - b0) / (g.sb * 2))))); if (f && !f0 && q(i)) [0, 1].forEach(c => AN.vuela({ h: DORSO, de: mini(q(i), 26, 37), a: mini(fe, 34, 48), d: 420, at: c * 60, llega: 60 + c * 70, meng: 1 })); });
  if (z.pot > a.pot) AN.sube(".potn b", a.pot, z.pot, 420, c => soles(c / 100), Math.max(0, at - 320));
  for (let i = a.up; i < z.up; i++) { const s = `.board>*:nth-child(${i + 1})`, r = AN.rect(s), k = i - a.up; if (r && g) { AN.tapa("", r, 490 + k * 190, `<i class="hue"></i>`); AN.vuela({ h: app.querySelector(s).outerHTML, volteo: DORSO, de: { left: innerWidth - 20, top: r.top - 90, width: r.width * .8, height: r.height * .8 }, a: r, at: 60 + k * 190, d: 430, giro: 40, oculta: s }); SND.en(400 + k * 190, "baja"); } }
}
LL.kres = LL["r:poker:res"] = () => { const g = KG(); if (!g || !g.res) return; app.querySelectorAll(".wincards .pcs .pc").forEach((e, i) => { e.id = "wc" + i; AN.mueve("#wc" + i, [{ rotate: "y 90deg", translate: "0 -14px" }, { rotate: "y 0deg", translate: "0 0" }], { d: 260, at: 320 + i * 110, e: AN.SALE, libre: 1 }); }); AN.chispas(AN.rect(".turn svg"), [SUN, "#E0A40F", "#fff", RED], { n: 22, r: 130, at: 200 }); };
const ganadas = n => `${n} ${n === 1 ? "ronda ganada" : "rondas ganadas"}`;
// Lo que se lleva el ganador, sin contar lo suyo que nadie igualó
const kwon = r => { const w = r.winners[0], sum = a => a.reduce((x, y) => PK.r2(x + y), 0); if (r.pots.length === 1 && r.pots[0].elig.length === 1) { const lost = r.rows.filter(x => x.id !== w).map(x => -x.net); return PK.r2(sum(lost) + Math.max(...lost)); } return sum(r.pots.filter(q => q.w.includes(w) && q.elig.length > 1).map(q => q.amt / q.w.length)); };
const kval = (v, x) => { const n = PK.r2(Number(String(v).replace(",", "."))); return n > 0 ? n : x; };
Object.assign(SH, {
  khow() {
    open("khow", "Cómo se juega", `<ul class="how">
      <li>${T(INK, "side", { arms: "wave" })}<span>Cada uno recibe <b>2 cartas</b> secretas. En la mesa se voltean <b>5</b> para todos: tres, una y una.</span></li>
      <li>${T(GREEN, "up", { arms: "up" })}<span>Gana la <b>mejor mano de 5</b>, combinando las tuyas con las de la mesa.</span></li>
      <li>${T(RED, "wink")}<span>Antes de cada volteada se apuesta: <b>pasar</b>, <b>pagar</b> lo que falta, <b>subir</b>, <b>all-in</b> (todo) o <b>retirarse</b>.</span></li>
      <li>${T("#B57A00", "side")}<span>Las <b>ciegas</b> son apuestas obligatorias de los dos que siguen al que reparte. Así siempre hay algo en juego.</span></li></ul><div class="ej"><b>Contra la app</b><p>Juegas tú solo, con fichas de mentira, y nada va al historial. Todos empiezan con 1,000. Puedes jugar hasta que quede uno, con ciegas que suben cada 6 rondas, o sin final, para practicar. Los rivales solo ven sus cartas y las de la mesa.</p></div><div class="ej"><b>Con varios celulares</b><p>Cada uno tiene sus cartas y apuesta desde el suyo. La mesa se voltea sola y la app dice quién ganó. Si alguien se queda sin conexión, después de 30 segundos pasa o se retira solo. Si alguien se va, los demás votan si siguen: el empate termina la partida, y también si no llegan al mínimo.</p></div>
      <button class="btn sun" data-a="khands">Ver qué mano gana</button><div style="margin-top:16px"><button class="btn ink" data-a="close">Entendido</button></div>`);
  },
  ksee() { const R = K.g.round, L = [...R.order].sort((a, b) => (b === R.turn) - (a === R.turn)); open("ksee", "¿Quién eres?", `<p>Toca tu nombre para ver tus cartas.</p><div class="rows lt gy tap">${L.map(id => `<button data-a="kask" data-v="${id}">${kav(id)}<span class="nm"><b>${kname(id)}</b>${id === R.turn ? "<span>Es su turno</span>" : ""}</span>${I("M9 5l7 7-7 7")}</button>`).join("")}</div>`); },
  kask(id) { open("kask", `¿Seguro que eres ${kname(id)}?`, `<div style="display:grid;place-items:center">${T(AV[P(id).c % AV.length], "side", { cls: "ask" })}</div><p style="text-align:center;margin:10px 0 18px">Que nadie más mire la pantalla.</p><div style="display:grid;gap:16px"><button class="btn sun" data-a="kmine" data-v="${id}">Sí, soy ${kname(id)}</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">No, volver</button></div>`); },
  kmine(id) { const b = kboard(K.g.round); open("kmine", `Cartas de ${kname(id)}`, `${kmineHTML(id)}${b.length ? `<p style="text-align:center;margin-top:10px">En la mesa</p><div class="pcs" style="justify-content:center">${b.map(cardF).join("")}</div>` : ""}<div style="margin-top:22px"><button class="btn ink" data-a="close">Ocultar</button></div>`); },
  khands() { open("khands", "Qué mano gana", `<p>De la más fuerte a la más débil.</p><ol class="hands">${HANDS.map(h => `<li><div><b>${h[0]}</b><span>${h[1]}</span></div><div class="pcs">${h[2].split(" ").map(cardF).join("")}</div></li>`).join("")}</ol><p>Si dos tienen lo mismo, gana la carta más alta. Si también es igual, empatan.</p><button class="btn ink" data-a="close">Cerrar</button>`); },
  kraise() {
    const g = KG(), o = PK.options(g), pot = PK.pot(g), st = kgrid(g), rd = v => PK.r2(Math.round(v / st) * st), q = [["Mínimo", o.min], ["Medio bote", rd(g.round.high + pot / 2)], ["Un bote", rd(g.round.high + pot)]].filter(([, v], i) => !i || v > o.min && v < o.max);
    open("kraise", ki("Subir", `Subir, ${kname(o.id)}`), `<div class="amount"><button class="ico" data-a="kstep" data-v="-1" aria-label="Menos">${I(IC.minus)}</button><label class="amt">${ki("", "<span>S/</span>")}<input id="kamt" inputmode="decimal" autocomplete="off" aria-label="Escribe el monto"></label><button class="ico" data-a="kstep" data-v="1" aria-label="Más">${I(IC.plus)}</button></div><p id="kput" style="text-align:center"></p>
      <input type="range" id="krange" min="${o.min}" max="${o.max}" step="${st}" aria-label="Monto"><div class="ends"><span>${soles(o.min)}</span><span>Todo: ${soles(o.max)}</span></div>
      <div class="seg" style="background:#E9ECF6;margin:16px 0">${q.map(([l, v]) => `<button data-a="kamt" data-v="${v}">${l}</button>`).join("")}</div><button class="btn sun" data-a="kdoraise">Subir</button>`);
    kamt(o.min);
  },
  kman(id) {
    const g = K.g, f = g.info[id]; sheet.dataset.id = id;
    open("kman", esc(f.name), `<p>${f.retired ? "Está fuera de la mesa" : "Tiene"}${f.retired ? "" : ` <b>${soles(f.stack)}</b>`}.</p><form class="field" data-f="kadd"><input id="kmoney" type="number" inputmode="decimal" step="any" min="0" placeholder="Monto" aria-label="Monto a sumar"><button class="btn sun">${f.retired ? "Volver" : "Sumar"}</button></form>
      <div class="seg" style="background:#E9ECF6;margin-bottom:18px">${[g.pozo / 2, g.pozo].map(v => `<button data-a="kquick" data-v="${PK.r2(v)}">+ ${soles(PK.r2(v))}</button>`).join("")}</div>${f.retired ? "" : `<button class="btn" data-a="kleave">Retirarlo de la mesa</button>`}`);
  },
  kadd() {
    const g = K.g, free = S.players.filter(p => !g.info[p.id]);
    open("kadd", "Se sumó alguien", `<p>Entra con ${soles(g.pozo)}. Luego puedes sumarle más.</p><div class="chips" style="margin:14px 0">${free.map(p => `<button class="chip" data-a="kjoin" data-v="${p.id}">${av(p)}<span>${esc(p.name)}</span></button>`).join("")}</div><form class="field" data-f="knew"><input id="knew" maxlength="14" placeholder="Nombre nuevo" autocomplete="off" autocapitalize="words" aria-label="Nombre nuevo"><button class="btn">Agregar</button></form>`);
  },
  kstop() { const g = K.g; open("kstop", "¿Qué hacemos?", `<div style="display:grid;gap:16px;margin-top:16px"><button class="btn ink" data-a="close">Seguir jugando</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="khome">Pausar e ir al inicio</button><button class="btn sun" data-a="kvoid">Anular solo esta ronda</button>${g.n > 1 ? `<button class="btn" data-a="kstopall">Terminar la partida</button>` : `<button class="btn" data-a="kdrop">Cancelar la partida</button>`}</div><p style="margin-top:16px">${g.n > 1 ? `En ambos casos, las apuestas de la ronda ${g.round.n} se devuelven.` : "No se guarda nada, porque aún no termina ninguna ronda."}</p>`); },
  kallin() { const g = KG(), o = PK.options(g); open("kallin", "¿All-in?", `<p>${ki("Apuestas todo lo que tienes", `${kname(o.id)} apuesta todo lo que tiene`)}: <b>${soles(g.info[o.id].stack)}</b>.</p><div style="display:grid;gap:16px;margin-top:18px"><button class="btn" data-a="kact" data-v="allin">Sí, all-in</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">No, volver</button></div>`); },
  kask2() { const n = pend(match(K.open)).length; open("kask2", "¿Borrar esta partida?", `<p>${n ? `Todavía ${n === 1 ? "falta 1 pago" : `faltan ${n} pagos`}. ` : ""}Se pierden sus cuentas y no se puede recuperar.</p><div style="display:grid;gap:16px;margin-top:18px"><button class="btn ink" data-a="close">No, conservarla</button><button class="btn" data-a="kdel">Sí, borrar</button></div>`); }
});
const kfmt = n => FM() ? String(Math.round(n * 100)) : Number.isInteger(n) ? String(n) : n.toFixed(2);
const kput = o => { const e = $("#kput"), bad = kv < o.min || kv > o.max; e.classList.toggle("neg", bad); e.textContent = kv < o.min ? `El mínimo es ${soles(o.min)}` : kv > o.max ? `${ki("Solo tienes", "Solo tiene")} ${soles(o.max)}` : kv === o.max ? ki("Es todo lo que tienes (all-in)", "Es todo lo que tiene (all-in)") : `${ki("Pones", "Pone")} ${soles(PK.r2(o.need + kv - KG().round.high))} más`; };
let kv = 0; const kamt = v => { const o = PK.options(KG()); v = PK.r2(v); if (o.max - v < kgrid(KG()) - .001) v = o.max; kv = PK.r2(Math.min(o.max, Math.max(o.min, v))); $("#kamt").value = kfmt(kv); kput(o); const r = $("#krange"); if (document.activeElement !== r || r.value != kv) r.value = kv; };
document.addEventListener("visibilitychange", () => { if (document.hidden && sheet.dataset.k === "kmine") close(); });
const ktoca = () => !FM() || S.gm.g.turno === "uyo" || (toast(RE.noturno), false); // contra la app, los botones están siempre: antes de tu turno solo avisan
async function kshare() {
  const m = match(K.open), t = `Poker del ${day(m)}\n\nPagos${m.direct ? "" : ` (La Casa: ${(m.nets.find(x => x.id === m.casa) || {}).name})`}:\n${mpays(m).map(p => `${m.paid[p.k] ? "[pagado] " : ""}${p.a} le paga a ${p.b}: ${soles(p.amt)}`).join("\n") || "Nadie debe nada."}\n\nResultados:\n${[...m.nets].sort((a, b) => b.net - a.net).map(x => `${x.name}: ${plus(x.net)}`).join("\n")}`;
  if (navigator.share) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; }
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); try { ok = document.execCommand("copy"); } catch { } a.remove(); }
  toast(ok ? "Cuentas copiadas. Pégalas en WhatsApp." : "Este navegador no deja copiar. Toma una captura.");
}
const shutSheet = () => { AN.baja(); sheet.hidden = true; sheet.dataset.k = ""; sheet.innerHTML = ""; };
Object.assign(A, {
  poker: () => { if (K.g) return go(!K.g.round ? "kbreak" : K.g.virtual && K.g.round.pass < K.g.round.order.length ? "kpass" : "ktable"); if (enSala("poker")) rwake(); go("ksetup"); },
  khow: () => SH.khow(), khands: () => SH.khands(), khist: () => go("khist"), kraise: () => ktoca() && SH.kraise(), kallin: () => ktoca() && SH.kallin(), kmodo: v => { S.set.kmodo = v; keep(); }, kstop: () => SH.kstop(), kadd: () => SH.kadd(), kman: v => SH.kman(+v),
  kgame: v => { K.open = v; K.who = null; go("kgame"); }, kwho: v => { const i = /^r_/.test(v) ? v : +v; K.who = K.who === i ? null : i; keep(); }, kask2: () => SH.kask2(), kshare: () => kshare(),
  kdone: v => { const m = match(K.open); m.paid[v] = !m.paid[v]; if (m.paid[v]) SND.ok(); touch(m); keep(); },
  kdeck: v => { K.cfg.deck = v; keep(); }, kseen: () => { const R = K.g.round; R.pass++; if (R.pass < R.order.length) return go("kpass"); K.undo = []; SND.go(); go("ktable"); },
  ksee: () => SH.ksee(), kask: v => SH.kask(+v), kmine: v => SH.kmine(+v),
  kset: (v, b) => { K.cfg[b.dataset.k] = +v; keep(); }, kcasa: v => { K.cfg.casa = +v; keep(); },
  kmove: (v, b) => { const o = K.cfg.order, i = +v, j = i + +b.dataset.d; if (o[j] == null) return; [o[i], o[j]] = [o[j], o[i]]; keep(); },
  kstart: () => { if (faltan3()) return; const c = K.cfg; if (c.deck === "cel" && c.order.length > 22) return toast("Una baraja alcanza para 22 personas"); if (!(c.sb > 0) || !(c.pozo > 0)) return toast("Revisa los montos"); if (c.sb * 2 > c.pozo) return toast(`Con ${soles(c.pozo)} por persona, la ciega chica puede ser hasta ${soles(PK.r2(c.pozo / 2))}`);
    const names = {}; c.order.forEach(i => names[i] = P(i).name); wake(); bigScreen(); K.g = PK.create({ seating: c.order, names, casa: c.casa, sb: c.sb, pozo: c.pozo, rounds: c.rounds }); K.g.virtual = c.deck === "cel"; K.paid = {}; kdeal(); },
  kact: v => { if (sheet.dataset.k) shutSheet(); if (FM()) return A.gm(JSON.stringify({ a: v })); snap(); PK.act(K.g, v); v === "fold" ? SND.skip() : SND.ficha(); buzz(25); save(); draw(); },
  kamt: v => kamt(+v), kstep: v => kamt(PK.r2(kv + v * KG().sb)), kdoraise: () => { const o = PK.options(KG()); if (kv < o.min || kv > o.max) return toast(kv < o.min ? `El mínimo es ${soles(o.min)}` : `${ki("Solo tienes", "Solo tiene")} ${soles(o.max)}`); shutSheet(); if (FM()) return A.gm(JSON.stringify({ a: "raise", n: kv })); if (S.scr === "rroom") { const R = KG().round; SND.ok(); buzz(40); return ract("apostar", { n: R.n, s: R.street, k: "raise", to: kv }); } snap(); PK.act(K.g, "raise", kv); SND.ok(); buzz(40); save(); draw(); },
  kstreet: () => { snap(); K.flip = [0, 3, 4][K.g.round.street]; PK.street(K.g); SND.desliza(); go("ktable"); }, kundo: () => { if (!K.undo.length) return; K.g = JSON.parse(K.undo.pop()); K.picks = []; K.sel = []; go("ktable"); },
  kshow: () => { if (K.g.virtual) return kauto(); K.picks = []; K.sel = []; PK.resolve(K.g, []).ask ? go("kwin") : kfinish(); }, kback: () => { K.picks = []; K.sel = []; go("ktable"); },
  ksel: v => { const i = +v; K.sel = K.sel.includes(i) ? K.sel.filter(x => x !== i) : [...K.sel, i]; keep(); }, kpick: () => { if (!K.sel.length) return toast("Toca al ganador"); K.picks.push(K.sel); K.sel = []; PK.resolve(K.g, K.picks).ask ? go("kwin") : kfinish(); },
  kbreak: () => { K.undo = []; go("kbreak"); }, kdeal: () => { const g = K.g, a = PK.active(g), b = a.filter(i => !g.info[i].stack); if (b.length) return toast(`${g.info[b[0]].name} no tiene dinero: súmale o retíralo`); if (a.length < 3) return toast("Se necesitan al menos 3 en la mesa"); if (g.virtual && a.length > 22) return toast("Una baraja alcanza para 22 personas"); kdeal(); },
  kmore: v => { const g = K.g; g.rounds = +v ? g.n + +v : null; keep(); }, kend: () => { const v = S.scr === "kend"; go("kend"); if (!v) gana(); }, kdir: v => { K.direct = v === "1"; K.paid = {}; keep(); }, kpaid: v => { K.paid[v] = !K.paid[v]; SND.ok(); keep(); },
  ksave: () => { const g = K.g, now = Date.now(), m = { key: "g" + now, at: new Date(now).toISOString(), upd: now, n: g.n, casa: g.casa, pozo: g.pozo, sb: g.sb, direct: !!K.direct, paid: { ...K.paid }, nets: PK.nets(g) }; K.past.push(m); K.g = null; K.undo = []; K.pre = null; K.paid = {}; K.open = m.key; K.who = null; push(m); go("kgame"); toast("Guardada en el historial"); },
  khome: () => { shutSheet(); A.home(); }, kvoid: () => { shutSheet(); K.g = JSON.parse(K.pre); K.undo = []; if (K.g.n) go("kbreak"); else kdeal(); }, kstopall: () => { shutSheet(); K.g = JSON.parse(K.pre); K.undo = []; go("kend"); }, kdrop: () => { shutSheet(); K.g = null; K.undo = []; go("ksetup"); },
  kquick: v => { PK.join(K.g, +sheet.dataset.id, "", +v); shutSheet(); keep(); }, kleave: () => { K.g.info[+sheet.dataset.id].retired = true; shutSheet(); keep(); },
  kjoin: v => { PK.join(K.g, +v, P(+v).name, K.g.pozo); shutSheet(); keep(); }, kdel: () => { const m = match(K.open); Object.assign(m, { del: true, nets: [], paid: {} }); shutSheet(); touch(m); go("khist"); }
});
document.addEventListener("input", e => { if (e.target.id === "krange") kamt(+e.target.value); if (e.target.id === "kamt") { kv = FM() ? PK.r2(kval(e.target.value.replace(/[.,\s]/g, ""), 0) / 100) : kval(e.target.value, 0); $("#krange").value = kv; kput(PK.options(KG())); } });
document.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.kn; if (!k) return; const v = kval(e.target.value, 0); if (v) K.cfg[k] = k === "rounds" ? Math.max(1, Math.round(v)) : v; setTimeout(keep); });
document.addEventListener("submit", e => {
  const f = e.target.dataset.f;
  if (f === "kadd") { const v = kval($("#kmoney").value, 0); if (!v) return toast("Escribe un monto"); PK.join(K.g, +sheet.dataset.id, "", v); shutSheet(); keep(); }
  if (f === "knew") { const n = $("#knew").value.trim(); if (!n) return; if (S.players.some(p => p.name.toLowerCase() === n.toLowerCase())) return toast("Ese nombre ya está"); const p = { id: S.nid++, name: n, on: true, c: S.players.length % AV.length }; S.players.push(p); PK.join(K.g, p.id, n, K.g.pozo); shutSheet(); keep(); }
});
if (!K.g && ["kpass", "ktable", "kwin", "kres", "kbreak", "kend"].includes(S.scr)) S.scr = "home";

/* ================= BOMBA ================= */
const FUSE = { corta: [12, 30], normal: [22, 55], larga: [40, 90] };
const seatOrder = () => { const ids = here().map(p => p.id), c = K.cfg; return c.order = [...c.order.filter(i => ids.includes(i)), ...ids.filter(i => !c.order.includes(i))]; };
const seatList = () => { const o = seatOrder(); return `<div class="seats">${o.map((id, i) => `<div data-fl="s:o${id}">${av(P(id))}<span>${esc(P(id).name)}</span><button data-a="kmove" data-v="${i}" data-d="-1" aria-label="Subir" ${i ? "" : "disabled"}>${I("M6 15l6-6 6 6", 24)}</button><button data-a="kmove" data-v="${i}" data-d="1" aria-label="Bajar" ${i < o.length - 1 ? "" : "disabled"}>${I("M6 9l6 6 6-6", 24)}</button></div>`).join("")}</div>`; };
const BOMB = (body = "#141A40", face = "side", lit = true, sp = SUN) => `<svg class="bomb" viewBox="0 -26 140 172" aria-hidden="true"><path d="M92 30Q98 2 118 4" fill="none" stroke="#B98A4A" stroke-width="7" stroke-linecap="round"/><rect x="74" y="22" width="34" height="20" rx="6" transform="rotate(24 91 32)" fill="${body}"/><circle cx="62" cy="88" r="55" fill="${body}"/><path d="M24 72q6-20 24-27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/><g transform="translate(2 34)">${FACE[face]()}</g>${lit ? `<g class="spark"><path d="M118-20l5 14 14-5-8 13 12 8-15 2 1 15-10-11-12 9 4-14-14-5 14-5-4-14 11 9z" fill="${sp}"/><circle cx="118" cy="4" r="6" fill="#fff"/></g>` : ""}</svg>`;
const BURST = `<svg class="burst" viewBox="-100 -100 200 200" aria-hidden="true">${[[96, 62, SUN], [74, 46, "#fff"]].map(([a, b, c], k) => `<path fill="${c}" d="M${Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? b : a - (i % 4 ? 0 : 14), t = i * Math.PI / 14 + k * .1; return `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; }).join("L")}z"/>`).join("")}</svg>`;
const HEART = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" ${on ? "" : 'opacity=".25"'} d="${SUIT.h}"/></svg>`;
const hearts = n => `<span class="hearts" aria-label="${n} ${n === 1 ? "vida" : "vidas"}">${Array.from({ length: S.bg.max }, (_, i) => HEART(i < n)).join("")}</span>`;
const blive = () => S.bg.order.filter(i => S.bg.lives[i] > 0), bnextOf = id => { const o = S.bg.order; let i = o.indexOf(id); do i = (i + 1) % o.length; while (S.bg.lives[o[i]] <= 0); return o[i]; };
const bafter = id => S.bg.lives[id] - (S.bg.hit === id ? 1 : 0);
const bword = () => { const g = S.bg; return g.mode === "sil" ? `<h2 class="syl">${g.q[0]}</h2><p>Di una palabra que la contenga</p>` : `<h2 class="cons">${esc(g.q[0])}</h2>`; };
const bdraw = () => { // sin repetir consignas hasta que se acaben
  const g = S.bg, L = BOMBA[g.mode][g.level], k = g.mode + g.level; S.bused = S.bused || {}; let u = S.bused[k] || []; if (u.length >= L.length) u = u.slice(-1);
  const free = L.map((_, i) => i).filter(i => !u.includes(i)), i = free[Math.floor(Math.random() * free.length)]; S.bused[k] = [...u, i]; g.q = L[i];
};
let bt;
function bclock() {
  clearInterval(bt); const g = S.bg; if (!g || !g.on) return; let last = performance.now(), next = 0;
  bt = setInterval(() => {
    if (S.bg !== g || !g.on || S.scr !== "bplay") return clearInterval(bt);
    const n = performance.now(); g.left -= n - last; last = n;
    if (g.left <= 0) return bboom();
    if (n >= next) { // se acelera, pero con un ritmo distinto en cada ronda para que nadie calcule el final
      const p = 1 - g.left / g.total, gap = Math.max(170, g.beat * (1 - .8 * Math.pow(p, g.curve))); next = n + gap; g.tk = !g.tk;
      SND.mecha(g.tk, p); buzz(gap < 420 ? 22 : 12); const b = $(".bplay .bomb"); if (b) { b.style.setProperty("--g", Math.min(gap, 500) + "ms"); b.classList.remove("beat"); void b.getBoundingClientRect(); b.classList.add("beat"); } if (Math.random() < .3) save();
    }
  }, 40);
}
function bboom() { clearInterval(bt); const g = S.bg; g.on = false; g.left = 0; g.hit = g.turn; sheet.hidden = true; sheet.dataset.k = ""; sheet.innerHTML = ""; SND.boom(); buzz([350, 70, 200, 70, 500]); go("bboom"); }
let blast = 0;
document.addEventListener("visibilitychange", () => { if (document.hidden && S.scr === "bplay" && S.bg && S.bg.on) { S.bg.on = false; save(); draw(); } });

Object.assign(SCR, {
  bsetup() {
    const s = S.set;
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Bomba</h1></div>${helpBtn("bhow")}
      <section class="sec" style="margin-top:16px"><h2>¿Qué hay que decir?</h2><div class="modes">${[["cat", "Categorías", "Algo que encaje", `<div class="bub">Cosas que hay en una cocina</div>`], ["sil", "Sílabas", "Una palabra que la tenga", `<div class="bub big">TRA</div>`]].map(m => `<button data-a="bset" data-k="bmode" data-v="${m[0]}" aria-pressed="${s.bmode === m[0]}"><b>${m[1]}</b><span>${m[2]}</span><i>${m[3]}</i></button>`).join("")}</div></section>
      <section class="sec opts"><div><span class="lb">Dificultad</span><div class="seg">${[["ninos", "Niños"], ["todos", "Para todos"]].map(o => `<button data-a="bset" data-k="blevel" data-v="${o[0]}" aria-pressed="${s.blevel === o[0]}">${o[1]}</button>`).join("")}</div></div>
        <div><span class="lb">Vidas</span><div class="seg">${[1, 3, 5].map(v => `<button data-a="bset" data-k="blives" data-v="${v}" aria-pressed="${s.blives === v}">${v}</button>`).join("")}</div></div>
        <div><span class="lb">Mecha</span><div class="seg">${["corta", "normal", "larga"].map(v => `<button data-a="bset" data-k="bfuse" data-v="${v}" aria-pressed="${s.bfuse === v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("")}</div></div></section>
      <section class="sec"><h2>Orden en la mesa</h2><p style="margin:-6px 0 12px">La bomba gira en este orden. Pónganse como están sentados.</p>${seatList()}</section>
      <div class="foot"><button class="btn" data-a="bstart">Empezar</button></div></div>`;
  },
  bready() {
    const g = S.bg, p = P(g.turn), bg = AV[p.c % AV.length], fg = lightBg(bg) ? INK : "#fff"; theme(bg); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="bquit" aria-label="Salir">${I(IC.x)}</button><b style="flex:1;font-size:19px">Ronda ${g.n}</b>${hearts(g.lives[g.turn])}</div>
      <div class="turn">${T(lightBg(bg) ? INK : SUN, "side", { arms: "wave" })}<p class="te">Empieza</p><h1 class="big">${esc(p.name)}</h1><p>Lee la consigna en voz alta:</p><div class="bcard">${bword()}</div><button class="link" style="color:inherit" data-a="bswap">Cambiar consigna</button></div>
      <div style="padding-top:16px"><button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="blight">Encender la mecha</button></div></div>`;
  },
  bplay() {
    const g = S.bg, p = P(g.turn), bg = AV[p.c % AV.length], fg = lightBg(bg) ? INK : "#fff", prev = g.h.at(-1); theme(bg); stayOn(true);
    app.innerHTML = `<div class="full bplay" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="bquit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span>${g.on ? `<button class="ico dk" data-a="bpause" aria-label="Pausar">${I(IC.pause)}</button>` : ""}</div>
      ${g.on ? `<div class="bcard">${bword()}</div><button class="hot" data-a="bpass" aria-label="Ya respondí, pasar la bomba">${BOMB(bg === INK ? RED : "#141A40", ["side", "up", "left"][g.h.length % 3], true, bg === SUN || bg === "#FF9A3D" ? RED : SUN)}<b>${esc(p.name)}</b><span>Responde y toca para pasarla a ${esc(P(bnextOf(g.turn)).name)}</span></button>
      <div style="padding-top:12px"><button class="btn white sm" data-a="bback" ${prev == null ? "disabled" : ""}>${prev == null ? "No vale, que regrese" : `No vale, regresa a ${esc(P(prev).name)}`}</button></div>`
      : `<div class="turn">${BOMB(bg === INK ? RED : "#141A40", "down", false)}<h1 class="big">En pausa</h1><p>La tiene ${esc(p.name)}. La mecha está detenida.</p></div><div style="padding-top:16px"><button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="bgo">Seguir</button></div>`}</div>`;
    if (g.on) bclock(); else clearInterval(bt);
  },
  bboom() {
    const g = S.bg, id = g.hit, n = bafter(id), live = g.order.filter(i => bafter(i) > 0), end = live.length < 2; theme(RED); stayOn(true);
    app.innerHTML = `<div class="full boom" style="--bg:${RED};--fg:#fff"><div class="turn" style="flex:none;padding-top:6px"><div class="blast">${BURST}${T(onRed(id), "meh")}</div><h1 class="big">¡BUM!</h1>
        <p class="te">${n ? `A ${esc(P(id).name)} ${n === 1 ? "le queda 1 vida" : `le quedan ${n} vidas`}` : `${esc(P(id).name)} queda fuera`}</p><p>También valía: ${esc(g.q[1])}.</p></div>
      <div class="rows lt bl">${[id, ...g.order.filter(i => i !== id)].map(i => `<div class="${bafter(i) ? "" : "out"}">${av(P(i))}<div class="nm"><b>${esc(P(i).name)}</b></div>${hearts(bafter(i))}</div>`).join("")}</div>
      <div class="stick" style="--mk:${RED};display:grid;gap:14px"><button class="btn sun" data-a="bnext">${end ? "Ver quién ganó" : "Siguiente ronda"}</button><button class="link" style="color:#fff" data-a="bwho">La tenía otra persona</button></div></div>`;
  },
  bend() {
    const g = S.bg, r = [...blive(), ...[...g.out].reverse()], w = P(r[0]); theme(SUN); stayOn(false);
    app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}"><div class="turn" style="flex:none;padding-top:8px"><div class="pop">${T(w.c % AV.length === 2 ? INK : AV[w.c % AV.length], "yay", { hat: "mias", arms: "up" })}</div><h1 class="big" style="font-size:clamp(38px,11vw,56px)">¡Ganó ${esc(w.name)}!</h1><p class="te">Sobrevivió a ${g.n} ${g.n === 1 ? "bomba" : "bombas"}</p></div>
      <div class="rows lt">${r.map((i, k) => `<div><strong style="width:1.3em;text-align:center">${k + 1}</strong>${av(P(i))}<div class="nm"><b>${esc(P(i).name)}</b><span>${k ? `Cayó en la ronda ${g.fell[i]}` : `Le ${g.lives[i] === 1 ? "quedó 1 vida" : `quedaron ${g.lives[i]} vidas`}`}</span></div></div>`).join("")}</div>
      ${endBtns("bstart", "Revancha", "bsetup")}</div>`;
  }
});
const bvuela = l => { AN.mueve(".hot .bomb", [{ translate: `${l * 70}vw -30px`, rotate: `${l * 70}deg` }, { translate: `${l * -10}px 0`, rotate: `${l * -7}deg`, offset: .7 }, { translate: "0 0", rotate: "0deg" }], { d: 330, e: AN.SALE }); AN.late(".hot b", 160, 1.15); }; // la bomba llega volando de las manos del otro
LL.bboom = () => { const n = bafter(S.bg.hit); AN.late(".bl>div:first-child .hearts", 620, 1.4, 460); if (AN.si()) SND.en(700, n ? "ay" : "pierde"); };
const onRed = id => { const c = AV[P(id).c % AV.length]; return c; };
Object.assign(SH, {
  bhow() { open("bhow", "Cómo se juega", `<ul class="how">
      <li>${T(INK, "side", { arms: "wave" })}<span>Sale una consigna y se enciende la mecha. Quien tiene el celular <b>responde en voz alta</b>.</span></li>
      <li>${T(GREEN, "wink", { arms: "up" })}<span><b>Toca la bomba</b> y pasa el celular al siguiente. No vale repetir respuestas.</span></li>
      <li>${BOMB("#141A40", "up")}<span>Nadie sabe cuándo explota: el tiempo es <b>secreto</b> y cambia en cada ronda. A quien le explote, pierde una vida.</span></li>
      <li>${T(RED, "yay")}<span>Si una respuesta no convence, el grupo decide y la bomba <b>regresa</b>. Gana el último en pie.</span></li></ul><button class="btn ink" data-a="close">Entendido</button>`); },
  bwho() { const g = S.bg; open("bwho", "¿Quién tenía la bomba?", `<div class="chips" style="margin:14px 0">${blive().map(i => `<button class="chip" data-a="bhit" data-v="${i}" aria-pressed="${g.hit === i}">${av(P(i))}<span>${esc(P(i).name)}</span></button>`).join("")}</div>`); }
});
const bround = () => { const g = S.bg, [a, b] = FUSE[S.set.bfuse]; g.n++; g.h = []; g.hit = null; g.on = false; g.total = g.left = (a + Math.random() * (b - a)) * 1000; g.beat = 850 + Math.random() * 350; g.curve = .8 + Math.random() * 1.8; bdraw(); go("bready"); };
Object.assign(A, {
  bomba: () => { if (here().length < 3) { toast(S.players.length > 2 ? "Marca al menos 3 jugadores" : "Agrega al menos 3 jugadores"); if (S.players.length < 3) A.people(); return; } go("bsetup"); },
  bsetup: () => { S.bg = null; go("bsetup"); }, bhow: () => SH.bhow(), bset: (v, b) => { const k = b.dataset.k; S.set[k] = k === "blives" ? +v : v; keep(); },
  bstart: () => { if (here().length < 3) return go("home"); wake(); bigScreen(); const o = [...seatOrder()], n = S.set.blives; S.bg = { order: o, max: n, lives: Object.fromEntries(o.map(i => [i, n])), out: [], fell: {}, n: 0, mode: S.set.bmode, level: S.set.blevel, turn: o[Math.floor(Math.random() * o.length)] }; bround(); },
  bswap: () => { bdraw(); keep(); }, blight: () => { wake(); S.bg.on = true; SND.go(); go("bplay"); }, bgo: () => { wake(); S.bg.on = true; go("bplay"); }, bpause: () => { S.bg.on = false; save(); draw(); },
  bpass: () => { const n = performance.now(), g = S.bg; if (!g.on || n - blast < 600) return; blast = n; g.h.push(g.turn); g.turn = bnextOf(g.turn); SND.vuelo(2); SND.en(120, "n"); buzz(35); save(); draw(); bvuela(1); },
  bback: () => { const g = S.bg; if (!g.h.length) return; blast = performance.now(); g.turn = g.h.pop(); SND.boing(); save(); draw(); bvuela(-1); },
  bwho: () => SH.bwho(), bhit: v => { S.bg.hit = +v; close(); save(); },
  bnext: () => { const g = S.bg, id = g.hit; g.lives[id]--; if (!g.lives[id]) { g.out.push(id); g.fell[id] = g.n; } g.hit = null; if (blive().length < 2) { go("bend"); return gana(); } g.turn = g.lives[id] ? id : bnextOf(id); bround(); },
  bquit: () => { S.bg.on = false; clearInterval(bt); save(); if (S.scr === "bplay") draw(); open("bquit", "¿Terminar la partida?", `<div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="bsetup2">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`); },
  bsetup2: () => { sheet.hidden = true; sheet.dataset.k = ""; sheet.innerHTML = ""; stayOn(false); A.bsetup(); }
});
if (S.bg) S.bg.on = false;

/* ================= PALABRA PROHIBIDA ================= */
FACE.shh = () => eye(42, 4) + eye(78, 4) + `<g transform="rotate(-5 60 76)"><rect x="38" y="68" width="44" height="15" rx="4" fill="#fff"/><path d="M53 71l14 9M67 71l-14 9" stroke="${RED}" stroke-width="4" stroke-linecap="round"/></g>`;
const xcats = () => CATS.filter(c => S.set.xcats.includes(c.id)), xteam = i => TEAMS[i], xnames = a => a.map(i => esc(P(i).name)).join(a.length === 2 ? " y " : ", ");
const xpts = t => t.words.reduce((a, w) => a + (w.s === "ok" ? 1 : w.s === "mal" ? -1 : 0), 0), xtot = i => S.xg.turns.filter(t => t.t === i).reduce((a, t) => a + xpts(t), 0);
const xsign = n => n < 0 ? "−" + -n : String(n), XST = { ok: "Acertada", mal: "Prohibida", paso: "Pasada", no: "Sin tiempo" };
let xt, xtap = 0;
function xdraw() { // no repite palabras hasta que se acaben las elegidas
  const g = S.xg, all = xcats().flatMap(c => c.words.map(w => ({ w, c: c.id }))); S.xused = S.xused || {}; let free = all.filter(x => !S.xused[x.w]);
  if (!free.length) { all.forEach(x => delete S.xused[x.w]); free = all.filter(x => !g.cur || x.w !== g.cur.w); }
  g.cur = free[Math.floor(Math.random() * free.length)]; S.xused[g.cur.w] = 1;
}
function xclock() {
  clearInterval(xt); const g = S.xg; if (!g || !g.on) return; let last = performance.now(), sec = Math.ceil(g.left / 1000);
  xt = setInterval(() => {
    if (S.xg !== g || !g.on || S.scr !== "xplay") return clearInterval(xt);
    const n = performance.now(); g.left -= n - last; last = n; const s = Math.max(0, Math.ceil(g.left / 1000));
    if (s !== sec) { sec = s; const e = $("#xc"); if (e) { e.textContent = s; e.classList.toggle("low", s <= 10); } if (s <= 5 && s) { SND.tick(s); buzz(15); } save(); }
    if (g.left <= 0) { clearInterval(xt); g.on = false; g.turns[g.i].words.push({ ...g.cur, s: "no" }); SND.tiempo(); buzz([250, 80, 250]); shutSheet(); go("xresult"); }
  }, 60);
}
document.addEventListener("visibilitychange", () => { if (document.hidden && S.scr === "xplay" && S.xg && S.xg.on) { S.xg.on = false; save(); draw(); } });

Object.assign(SCR, {
  xsetup() {
    fixTeams(); const g = here(), s = S.set, on = xcats(), all = on.length === CATS.length;
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1 style="font-size:26px">Palabra prohibida</h1></div>
      ${helpBtn("xhow")}
      <section class="sec opts"><div><span class="lb">Palabras prohibidas por carta</span>${seg("xn", [[3, "3, más fácil"], [5, "5, normal"]])}</div>
        <div><span class="lb">Tiempo por turno</span>${seg("xtime", [[60, "60 s"], [90, "90 s"], [120, "2 min"]])}</div>
        <div><span class="lb">Turnos por persona</span>${seg("xlaps", [[1, 1], [2, 2], [3, 3]])}</div>
        ${g.length >= 6 ? `<div><span class="lb">Cuántos equipos</span>${seg("nt", [2, 3, 4].filter(x => x * 2 <= g.length).map(x => [x, x]))}</div>` : ""}</section>
      <section class="sec"><h2>Categorías <button class="link" data-a="xall">${all ? "Quitar todas" : "Elegir todas"}</button></h2><div class="cats">${CATS.map(c => `<button class="cat" style="--bg:${c.id === "animales" ? "#4FC79B" : c.bg};--fg:${c.ink}" data-a="xcat" data-v="${c.id}" aria-pressed="${on.includes(c)}">${catFace(c)}<b>${c.name}</b><i>${I(IC.ok, 18, INK)}</i></button>`).join("")}</div></section>
      <section class="sec"><h2>Equipos <button class="link" data-a="mix">Mezclar</button></h2>
        ${S.teams.map((t, i) => `<div class="team" style="--bg:${TEAMS[i][1]};--fg:${TEAMS[i][2]}"><h3>${TEAMS[i][0]}</h3><div class="chips">${t.map(id => `<button class="chip" data-a="move" data-v="${id}" data-t="${i}">${av(P(id))}<span>${esc(P(id).name)}</span></button>`).join("") || `<span class="none">Sin jugadores</span>`}</div></div>`).join("")}
        <p style="margin-top:10px">Toca un nombre para cambiarlo de equipo.</p></section>
      <div class="foot"><button class="btn" data-a="xstart" aria-disabled="${!on.length}">${on.length ? "Empezar" : "Elige una categoría"}</button></div></div>`;
  },
  xready() {
    const g = S.xg, t = g.turns[g.i], [name, bg, fg] = xteam(t.t); theme(bg); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="xquit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span><b>Turno ${g.i + 1} de ${g.turns.length}</b></div>
      <div class="turn"><div class="pop">${T(fg === INK ? INK : SUN, "side", { arms: "wave" })}</div><p class="te">Te toca describir,</p><h1 class="big">${esc(P(t.p).name)}</h1></div>
      <div class="duty"><div>${T(bg, "up")}<p><b>Adivina${g.teams[t.t].length > 2 ? "n" : ""} ${xnames(g.teams[t.t].filter(i => i !== t.p))}.</b> Sin mirar la pantalla.</p></div><div>${av(P(t.v))}<p><b>Vigila ${esc(P(t.v).name)}.</b> Mira la pantalla a tu lado y te atrapa si dices una prohibida.</p></div></div>
      <div style="padding-top:18px"><button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="xgo">Estamos listos</button></div></div>`;
  },
  xplay() {
    const g = S.xg, t = g.turns[g.i], [, bg, fg] = xteam(t.t), c = CATS.find(k => k.id === g.cur.c), s = Math.max(0, Math.ceil(g.left / 1000)); theme(bg); stayOn(true);
    app.innerHTML = `<div class="full xplay" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="xquit" aria-label="Salir">${I(IC.x)}</button><b class="xc ${s <= 10 ? "low" : ""}" id="xc">${s}</b><span class="xp" aria-label="Puntos del turno">${xsign(xpts(t))}</span></div>
      ${g.on ? `<div class="taboo pop2" data-fl="carta"><div class="tile" style="--t:${c.bg}">${tileIn(g.cur.w, c.id)}</div><h1>${esc(g.cur.w)}</h1><p>No puedes decir</p><ul>${TABU[g.cur.w].split("|").slice(0, g.k).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="xb"><button class="btn white" data-a="xans" data-v="paso" ${g.pass ? "" : "disabled"}>Pasar<small>${g.pass ? `Quedan ${g.pass}` : "Ya no quedan"}</small></button><button class="btn ${bg === GREEN ? "sun" : "ok"}" data-a="xans" data-v="ok">¡Adivinó!</button></div>
      <button class="btn ${bg === RED ? "ink" : ""}" data-a="xans" data-v="mal">¡Dijo una prohibida!</button>`
      : `<div class="turn">${T(fg === INK ? INK : SUN, "shh")}<h1 class="big">En pausa</h1><p>La palabra está escondida y el tiempo detenido.</p></div><button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="xgo2">Seguir</button>`}</div>`;
    if (g.on) xclock(); else clearInterval(xt);
  },
  xresult() {
    const g = S.xg, t = g.turns[g.i], n = xpts(t), [name] = xteam(t.t); theme(FON);
    app.innerHTML = `<div class="scr"><div class="score"><span class="n">${xsign(n)}</span><div><h1>${Math.abs(n) === 1 ? "punto" : "puntos"} para el ${name.toLowerCase()}</h1><p>¿Algo quedó mal? Toca la palabra para corregirla.</p></div></div>
      <ul class="list">${t.words.map((w, i) => `<li class="${w.s}"><button data-a="xfix" data-v="${i}"><i class="st">${I({ ok: IC.ok, paso: IC.skip, no: IC.minus, mal: IC.x }[w.s], 24, w.s === "ok" || w.s === "mal" ? "#fff" : INK)}</i><span>${esc(w.w)}</span>${foto(w.w)}<em>${XST[w.s]}</em></button></li>`).join("")}</ul>
      <h2 style="font-size:22px;margin-top:12px">Así van</h2><div class="rank small">${g.teams.map((_, i) => `<div>${T(TEAMS[i][1], "side")}<span>${TEAMS[i][0].replace("Equipo ", "").replace(/^./, x => x.toUpperCase())}</span><strong>${xsign(xtot(i))}</strong></div>`).join("")}</div>
      <div class="foot"><button class="btn" data-a="xnext">${g.i + 1 < g.turns.length ? `Le toca a ${esc(P(g.turns[g.i + 1].p).name)}` : "Ver quién ganó"}</button></div></div>`;
  },
  xfinal() {
    const g = S.xg, r = g.teams.map((m, i) => ({ i, m, s: xtot(i) })).sort((a, b) => b.s - a.s), top = r.filter(x => x.s === r[0].s), ws = g.turns.flatMap(t => t.words), c = TEAMS[top[0].i][1]; theme(SUN); stayOn(false);
    const best = {}; g.turns.forEach(t => best[t.p] = (best[t.p] || 0) + xpts(t)); const mx = Math.max(...Object.values(best)), star = Object.keys(best).filter(k => best[k] === mx).map(Number);
    app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}"><div class="turn" style="flex:none;padding-top:8px"><div class="pop">${T(c === SUN ? INK : c, "yay", { arms: "up", hat: "mias" })}</div><h1 class="big" style="font-size:clamp(36px,10.500vw,54px)">${top.length > 1 ? "¡Empate!" : `¡Ganó el ${TEAMS[top[0].i][0].toLowerCase()}!`}</h1>
        <p>${mx > 0 && star.length < 3 ? `${xnames(star)} ${star.length > 1 ? "fueron quienes mejor describieron" : "fue quien mejor describió"}, con ${mx} ${mx === 1 ? "punto" : "puntos"}.` : `Se escaparon ${ws.filter(w => w.s === "mal").length} prohibidas.`}</p></div>
      <div class="rank">${r.map(x => `<div>${T(TEAMS[x.i][1], x.s === r[0].s ? "yay" : "side")}<span>${TEAMS[x.i][0]}</span><strong>${xsign(x.s)}</strong></div>`).join("")}</div>${endBtns("xstart", "Revancha", "xsetup")}</div>`;
  }
});
SH.xhow = () => open("xhow", "Cómo se juega", `<ul class="how">
    <li>${T(INK, "side", { arms: "wave" })}<span>Uno ve la palabra y se la <b>describe a su equipo</b> hablando. No vale hacer gestos, deletrear, traducir ni decir una parte de ella.</span></li>
    <li>${T(RED, "shh")}<span>Tampoco puede decir las <b>prohibidas</b> ni sus derivadas. Su equipo sí puede decir lo que quiera.</span></li>
    <li>${T(BLUE, "left", { arms: "up" })}<span>Alguien del otro equipo <b>vigila la pantalla</b>. Si se escapa una prohibida, pierden 1 punto.</span></li></ul>
  <div class="ej"><b>Ejemplo: PLAYA</b><p class="no">Prohibidas: mar, arena, sol, verano, bañarse</p><p><b>Pista:</b> “Fuimos en enero, con sombrilla, y volvimos rojos como camarones”.</p><p><b>Equipo:</b> “¿La piscina?”</p><p><b>Pista:</b> “No, donde hay olas y venden helados”.</p><p><b>Equipo:</b> “¡La playa!”</p></div>
  <p>Cada acierto suma 1. Pasar no resta, pero solo hay 3 por turno.</p><button class="btn ink" style="margin-top:14px" data-a="close">Entendido</button>`);
Object.assign(A, {
  tabu: () => { if (here().length < 4) { toast(S.players.length > 3 ? "Marca al menos 4 jugadores" : "Agrega al menos 4 jugadores"); if (S.players.length < 4) A.people(); return; } go("xsetup"); },
  xsetup: () => { S.xg = null; go("xsetup"); }, xhow: () => SH.xhow(),
  xcat: v => { const c = S.set.xcats; S.set.xcats = c.includes(v) ? c.filter(x => x !== v) : [...c, v]; keep(); }, xall: () => { S.set.xcats = xcats().length === CATS.length ? [] : CATS.map(c => c.id); keep(); },
  xstart: () => {
    if (here().length < 4) return go("home"); if (!xcats().length) return toast("Elige al menos una categoría"); fixTeams(); if (S.teams.some(t => t.length < 2)) { toast("Cada equipo necesita al menos 2 jugadores"); if (S.scr !== "xsetup") go("xsetup"); return; }
    wake(); bigScreen(); const tm = S.teams.map(t => [...t]), m = Math.max(...tm.map(t => t.length)), turns = [], seen = {};
    for (let r = 0; r < m * S.set.xlaps; r++) tm.forEach((t, i) => { const o = tm[(i + 1 + r % (tm.length - 1)) % tm.length], k = tm.indexOf(o); seen[k] = seen[k] || 0; turns.push({ p: t[r % t.length], t: i, v: o[seen[k]++ % o.length], words: [] }); });
    S.xg = { teams: tm, turns, i: 0, k: S.set.xn, on: false, pass: 3, left: 0, cur: null }; xcats().forEach(c => { for (const h in HOJAS) if (h.startsWith(c.id + "-") && !pre[h]) (pre[h] = new Image()).src = `hojas/${h}.webp`; }); go("xready");
  },
  xgo: () => { wake(); const g = S.xg; g.left = S.set.xtime * 1000; g.pass = 3; g.turns[g.i].words = []; xdraw(); g.on = true; SND.go(); go("xplay"); }, xgo2: () => { wake(); S.xg.on = true; go("xplay"); },
  xans: v => {
    const g = S.xg, n = performance.now(); if (!g.on || g.left <= 0 || n - xtap < 450 || v === "paso" && !g.pass) return; xtap = n; if (v === "paso") g.pass--;
    g.turns[g.i].words.push({ ...g.cur, s: v }); v === "ok" ? SND.ok() : v === "mal" ? SND.bad() : SND.skip(); buzz(v === "mal" ? [120, 60, 120] : 35); xdraw(); save(); draw(); { const p = AN.prev("carta"), W = innerWidth, a = p && { left: p.r.left + (v === "ok" ? W : v === "mal" ? 0 : -W), top: p.r.top + (v === "ok" ? -160 : v === "mal" ? innerHeight : 60), width: p.r.width, height: p.r.height }; if (p) AN.vuela({ h: p.h, de: p.r, a, d: 340, alto: 0, llega: v === "ok" ? 22 : v === "mal" ? -14 : -18, libre: 1 }); SND.vuelo(1.6); AN.late(".xp", 160, 1.4); if (v === "ok") AN.chispas(AN.rect(".xp"), [SUN, MINT, "#fff"], { at: 200, n: 10 }); else if (v === "mal") AN.tiembla(".xp", 160); }
  },
  xfix: v => { const w = S.xg.turns[S.xg.i].words[+v], o = ["ok", "mal", "paso"]; w.s = o[(o.indexOf(w.s) + 1) % 3]; keep(); },
  xnext: () => { const g = S.xg; if (++g.i < g.turns.length) go("xready"); else { go("xfinal"); gana(); } },
  xquit: () => { const g = S.xg; g.on = false; clearInterval(xt); save(); if (S.scr === "xplay") draw(); open("xquit", "¿Terminar la partida?", `<p>Se perderán los puntos de esta partida.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="xbye">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`); },
  xbye: () => { shutSheet(); stayOn(false); A.xsetup(); }
});
if (S.xg) S.xg.on = false;

/* ================= ¿QUIÉN ES MÁS PROBABLE? ================= */
const ORANGE = "#FF9A3D", PURP = "#7A4BD8", QBG = [PURP, ORANGE, BLUE, RED, GREEN];
const QT = [["familia", "Familia", ORANGE, INK, () => T(INK, "yay")], ["navidad", "Fiestas", "#027246", "#fff", () => T(SUN, "side", { hat: "navidad" })], ["picantes", "Picantes", "#D02E25", "#fff", () => T(SUN, "wink")], ["quepasa", "¿Y si pasara?", PURP, "#fff", () => T(MINT, "up")], ["ninos", "Niños", "#FDBF1E", INK, () => T(RED, "side", { hat: "ninos" })], ["mias", "Nuestras", "#C3D3FF", INK, () => T(BLUE, "side", { hat: "mias" })]];
const DEDO = (c = SUN) => `<svg class="dedo" viewBox="0 0 120 150" aria-hidden="true"><rect x="44" y="4" width="30" height="92" rx="15" fill="${c}"/><rect x="20" y="62" width="82" height="66" rx="26" fill="${c}"/><path d="M50 74h22M76 74h18M76 92h18M76 109h14" stroke="${INK}" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/><path d="M26 92q18-14 34-4 8 8-4 14l-16 6" fill="${c}" stroke="${INK}" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/><rect x="26" y="122" width="70" height="24" rx="8" fill="#fff"/></svg>`;
const qown = () => S.qmine || (S.qmine = []), qlist = k => k === "mias" ? qown().map(x => [x, "suya"]) : PROB[k], qon = () => QT.map(t => t[0]).filter(k => S.set.qcats.includes(k) && qlist(k).length);
const qnames = a => { const n = a.map(i => esc(P(i).name)); return n.length > 1 ? n.slice(0, -1).join(", ") + " y " + n.at(-1) : n[0] || ""; };
const QDEF = ["Tiene derecho a defenderse.", "Que confiese ahora mismo.", "Cuéntennos la última vez que pasó.", "Que alguien traiga las pruebas.", "Que diga “es mentira” sin reírse.", "¿Reincidente? Que hable la familia.", "Diez segundos para dar una excusa.", "Que elija a un abogado defensor."];
function qdraw() { // reparte entre los temas elegidos, sin repetir hasta que se acaben
  const g = S.qg; S.qused = S.qused || {}; const all = qon().flatMap(k => qlist(k).map(([t, r]) => ({ t, r, k }))); let free = all.filter(x => !S.qused[x.t]);
  if (!free.length) { all.forEach(x => delete S.qused[x.t]); free = all.length > 1 ? all.filter(x => !g.cur || x.t !== g.cur.t) : all; }
  const ks = [...new Set(free.map(x => x.k))].filter((k, _, a) => a.length < 2 || k !== (g.cur && g.cur.k)), k = ks[Math.floor(Math.random() * ks.length)], f = free.filter(x => x.k === k); g.cur = f[Math.floor(Math.random() * f.length)]; S.qused[g.cur.t] = 1;
}
let qt;
function qcount() {
  clearInterval(qt); let n = 3; const show = () => { const e = $("#qn"); if (!e) return clearInterval(qt); e.innerHTML = n ? n : "¡YA!"; e.classList.toggle("ya", !n); e.classList.remove("pum"); void e.offsetWidth; e.classList.add("pum"); n ? (SND.cuenta3(n), buzz(30)) : (SND.go(), buzz([120, 50, 200])); };
  show(); qt = setInterval(() => { if (S.scr !== "qcount") return clearInterval(qt); if (--n >= 0) show(); if (n < -1) { clearInterval(qt); S.qsel = []; go("qpick"); } }, 800);
}
const qtop = g => `<div class="top"><button class="ico dk" data-a="qquit" aria-label="Terminar">${I(IC.x)}</button><span style="flex:1"></span><b>Frase ${g.n}${g.max ? " de " + g.max : ""}</b></div>`;
const qcol = () => { const g = S.qg, bg = QBG[(g.n - 1) % QBG.length]; return [bg, lightBg(bg) ? INK : "#fff"]; };

Object.assign(SCR, {
  qsetup() {
    const s = S.set, on = qon();
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1 style="font-size:24px">¿Quién es más probable?</h1></div>${helpBtn("qhow")}${modoSeg("probable", "Todos señalan a la vez y uno anota.")}
      ${enSala("probable") ? rpanel("probable", "mias", `<section class="sec">${RJ.probable.cats()}</section><section class="sec opts">${RJ.probable.conf(rcget("probable"), "rcs0")}</section><section class="sec"><button class="btn white sm" data-a="qmine">${I(IC.plus, 22)}${qown().length ? `Nuestras frases (${qown().length})` : "Escribir nuestras frases"}</button></section>`, RJ.probable.falta()) : `<section class="sec"><h2>Temas</h2><div class="cats">${QT.map(([k, n, bg, fg, f]) => `<button class="cat" style="--bg:${bg};--fg:${fg}" data-a="qcat" data-v="${k}" aria-pressed="${on.includes(k)}">${f()}<b>${n}</b><i>${I(IC.ok, 18, INK)}</i></button>`).join("")}</div>
        <p style="margin-top:12px">${on.includes("picantes") ? "Picantes está encendido: coqueteos, ex, chismes y tragos de más. Mejor sin niños en la mesa." : "Picantes está apagado. Enciéndelo cuando los niños se vayan a dormir."}</p></section>
      <section class="sec opts"><div><span class="lb">Cuántas frases</span>${seg("qmax", [[10, 10], [20, 20], [30, 30], [0, "Libre"]])}</div></section>
      <section class="sec"><button class="btn white sm" data-a="qmine">${I(IC.plus, 22)}${qown().length ? `Nuestras frases (${qown().length})` : "Escribir nuestras frases"}</button></section>
      <div class="foot"><button class="btn" data-a="qstart" aria-disabled="${!on.length}">${pide3(on.length ? "Empezar" : "Elige un tema")}</button></div>`}</div>`;
  },
  qask() {
    const g = S.qg, [bg, fg] = qcol(); theme(bg); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}">${qtop(g)}
      <div class="turn qfr">${DEDO(bg === ORANGE ? "#fff" : SUN)}<p class="te">¿Quién es más probable que</p><h1>${esc(g.cur.t)}?</h1></div>
      <div style="padding-top:16px;display:grid;gap:14px"><button class="btn ${bg === RED || bg === GREEN || bg === BLUE || bg === PURP ? "sun" : "ink"}" data-a="qgo">Contar y señalar</button><button class="btn white sm" data-a="qskip">Cambiar frase</button></div></div>`;
  },
  qcount() {
    const g = S.qg, [bg, fg] = qcol(); theme(bg);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}">${qtop(g)}<div class="turn"><b class="qn" id="qn">3</b><p class="te">Que ${esc(g.cur.t)}</p></div></div>`; qcount();
  },
  qpick() {
    const g = S.qg, [bg, fg] = qcol(), sel = S.qsel || []; theme(bg);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}">${qtop(g)}<h1 style="font-size:30px;margin-top:16px">¿Quién recibió más dedos?</h1><p style="margin:6px 0 16px">Si hubo empate, marca a todos los empatados.</p>
      <div class="vote">${here().map(p => `<button data-a="qsel" data-v="${p.id}" aria-pressed="${sel.includes(p.id)}" style="--bg:#fff;--fg:${INK}">${T(AV[p.c % AV.length], sel.includes(p.id) ? "meh" : "side", { cls: "av" })}<b>${esc(p.name)}</b></button>`).join("")}</div>
      <div class="stick qs" style="--mk:${bg};display:grid;gap:12px"><button class="btn ${bg === ORANGE ? "ink" : "sun"}" data-a="qhit" aria-disabled="${!sel.length}">${sel.length ? `Fue${sel.length > 1 ? "ron" : ""} ${qnames(sel)}` : "Toca al más señalado"}</button><button class="btn white sm" data-a="qgo">Contar otra vez</button></div></div>`;
  },
  qhit() {
    const g = S.qg, h = g.hits.at(-1), last = g.max && g.n >= g.max; theme(FON);
    app.innerHTML = `<div class="full" style="--bg:${FON};--fg:${INK}">${qtop(g)}<div class="turn"><div class="qcul">${h.ids.slice(0, 3).map(i => T(AV[P(i).c % AV.length], "meh", { arms: "up" })).join("")}</div><h1 class="big" style="font-size:clamp(38px,11vw,58px)">¡${qnames(h.ids)}!</h1><p>Según todos, es más probable que</p><p class="te">${esc(h.t)}</p><div class="bcard" style="margin-top:14px"><b style="font-size:22px">${h.ids.length > 1 ? "Tienen derecho a defenderse." : QDEF[h.d]}</b></div></div>
      <div style="padding-top:16px;display:grid;gap:14px"><button class="btn" data-a="qnext">${last ? "Ver los títulos" : "Siguiente frase"}</button>${last ? "" : `<button class="btn white sm" data-a="qend">Terminar y ver títulos</button>`}</div></div>`;
  },
  qend() {
    const g = S.qg, R = qtitles(), top = R.filter(x => x.n && x.n === R[0].n); theme(FON); stayOn(false);
    app.innerHTML = `<div class="full" style="--bg:${FON};--fg:${INK}"><div class="turn" style="flex:none;padding-top:8px"><div class="pop">${T(AV[P(top[0].id).c % AV.length], "yay", { arms: "up", hat: "mias" })}</div><h1 class="big" style="font-size:clamp(34px,10vw,50px)">${top.length > 1 ? "¡Empate de dedos!" : `¡${esc(P(top[0].id).name)}!`}</h1><p class="te">${top.length > 1 ? `${qnames(top.map(x => x.id))}, con ${top[0].n} ${top[0].n === 1 ? "frase" : "frases"} cada uno` : `La persona más señalada, con ${top[0].n} ${top[0].n === 1 ? "frase" : "frases"}`}</p></div>
      <h2 style="font-size:24px;margin:22px 0 10px">Los títulos de hoy</h2>
      <div class="rows lt full5">${R.map(x => `<div><div class="line">${av(P(x.id))}<div class="nm"><b>${esc(P(x.id).name)}</b><span>${x.title[0]}</span></div><strong>${x.n}</strong></div><p class="qt">${x.title[1]}</p>${x.why ? `<span class="left">Le tocó: que ${esc(x.why)}</span>` : ""}</div>`).join("")}</div>${endBtns("qstart", "Otra ronda", "qsetup")}</div>`;
  }
});
// Un título por persona según lo que más le señalaron, sin repetir títulos si se puede
function qtitles(g = S.qg) {
  const R = g.ids.map(id => { const h = g.hits.filter(x => x.ids.includes(id)), c = {}; h.forEach(x => c[x.r] = (c[x.r] || 0) + 1); return { id, h, n: h.length, tags: Object.keys(c).sort((a, b) => c[b] - c[a]) }; }).sort((a, b) => b.n - a.n), used = new Set();
  R.forEach(x => { const t = x.tags.find(k => !used.has(k)) || x.tags[0]; if (t) { used.add(t); x.title = RASGO[t]; x.why = x.h.filter(k => k.r === t).at(-1).t; } else x.title = ["Expediente limpio", "Nadie le señaló nada. Sospechoso."]; }); return R;
}
Object.assign(SH, {
  qhow() { open("qhow", "Cómo se juega", `<ul class="how">
      <li>${T(INK, "side", { arms: "wave" })}<span>Alguien lee la frase en voz alta. Piensen rápido a quién le queda.</span></li>
      <li>${DEDO(SUN)}<span>A la cuenta de tres, <b>todos señalan a la vez</b>. También vale señalarse a uno mismo.</span></li>
      <li>${T(RED, "meh", { arms: "up" })}<span>Quien reciba <b>más dedos</b> se lleva la frase. Puede defenderse o confesar.</span></li>
      <li>${T(GREEN, "yay", { hat: "mias" })}<span>Al final cada uno recibe <b>un título</b>. Nadie gana ni pierde: es para reírse.</span></li></ul><div class="ej"><b>Con varios celulares</b><p>En vez de señalar, cada uno vota en secreto desde el suyo. El resultado sale cuando votan todos o se acaba el tiempo. Si alguien se va, los demás votan si siguen: el empate termina la partida, y también si no llegan al mínimo.</p></div><button class="btn ink" data-a="close">Entendido</button>`); },
  qmine() { open("qmine", "Nuestras frases", `<p><b>¿Quién es más probable que…</b></p><form class="field" data-f="qmine"><input id="qin" maxlength="80" placeholder="se robe el pavo" autocomplete="off" aria-label="Completa la frase"><button class="btn sun">Agregar</button></form>
      <div class="qown">${qown().map((x, i) => `<div><span>${esc(x)}</span><button data-a="qdel" data-v="${i}" aria-label="Borrar">${I(IC.trash, 22)}</button></div>`).join("") || `<p>Aún no hay frases. Las bromas internas son las mejores.</p>`}</div><button class="btn ink" data-a="close">Listo</button>`); }
});
Object.assign(A, {
  probable: () => { if (enSala("probable")) rwake(); go("qsetup"); },
  qsetup: () => { S.qg = null; go("qsetup"); }, qhow: () => SH.qhow(), qmine: () => { SH.qmine(); },
  qcat: v => { if (v === "mias" && !qown().length) return SH.qmine(); const c = S.set.qcats; S.set.qcats = c.includes(v) ? c.filter(x => x !== v) : [...c, v]; keep(); },
  qdel: v => { qown().splice(+v, 1); save(); SH.qmine(); },
  qstart: () => { if (faltan3()) return; if (!qon().length) return toast("Elige al menos un tema"); wake(); bigScreen(); S.qg = { ids: here().map(p => p.id), max: S.set.qmax, n: 1, hits: [], cur: null }; qdraw(); go("qask"); },
  qskip: () => { qdraw(); SND.skip(); keep(); }, qgo: () => { wake(); go("qcount"); },
  qsel: v => { const i = +v, s = S.qsel || []; S.qsel = s.includes(i) ? s.filter(x => x !== i) : [...s, i]; keep(); },
  qhit: () => { const g = S.qg, s = S.qsel || []; if (!s.length) return toast("Toca a quien recibió más dedos"); g.hits.push({ t: g.cur.t, r: g.cur.r, ids: s, d: Math.floor(Math.random() * QDEF.length) }); S.qsel = []; SND.chiste(); buzz([60, 40, 120]); go("qhit"); },
  qnext: () => { const g = S.qg; if (g.max && g.n >= g.max) return A.qend(); g.n++; qdraw(); go("qask"); }, qend: () => { shutSheet(); go("qend"); gana(); },
  qquit: () => { clearInterval(qt); const g = S.qg; if (S.scr === "qcount") go("qask"); open("qquit", "¿Terminar la partida?", `<div style="display:grid;gap:16px;margin-top:16px"><button class="btn ink" data-a="close">Seguir jugando</button>${g.hits.length ? `<button class="btn sun" data-a="qend">Terminar y ver títulos</button>` : ""}<button class="btn" data-a="qbye">Salir sin títulos</button></div>`); },
  qbye: () => { shutSheet(); stayOn(false); A.qsetup(); }
});
document.addEventListener("submit", e => {
  if (e.target.dataset.f !== "qmine") return; let v = $("#qin").value.trim().replace(/^¿?\s*qui[eé]n es m[aá]s probable que\s*/i, "").replace(/^(…|\.\.\.)?\s*que\s+/i, "").replace(/[?.…\s]+$/, ""); if (v.length < 3) return toast("Escribe una frase"); v = v[0].toLowerCase() + v.slice(1);
  if (qown().some(x => x.toLowerCase() === v.toLowerCase())) return toast("Esa frase ya está"); qown().unshift(v); if (!S.set.qcats.includes("mias")) S.set.qcats = [...S.set.qcats, "mias"]; keep(); SH.qmine(); $("#qin").focus();
});

/* ================= TRIVIA ================= */
HAT.birrete = `<path d="M34 34V20h52v14z" fill="#1F2A6B"/><path d="M60-6L4 12l56 16 56-16z" fill="#1F2A6B"/><path d="M104 14v20" stroke="#FFC531" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="38" r="7" fill="#FFC531"/>`;
HAT.boina = `<path d="M22 34Q14 6 58 4q50-2 44 24-2 8-16 8z" fill="#D93A30"/><path d="M60 5l5-11" stroke="#D93A30" stroke-width="6" stroke-linecap="round"/>`;
HAT.romano = `<path d="M30-2Q60-20 92 0l-6 14H36z" fill="#D93A30"/><path d="M26 36Q28 8 60 8t34 28z" fill="#C9D0EA"/><rect x="22" y="29" width="76" height="8" rx="4" fill="#fff"/>`;
HAT.atomo = `<g fill="none" stroke="#fff" stroke-width="4.500"><ellipse cx="60" cy="8" rx="36" ry="12" transform="rotate(24 60 8)"/><ellipse cx="60" cy="8" rx="36" ry="12" transform="rotate(-24 60 8)"/></g><circle cx="60" cy="8" r="7" fill="#FFC531"/>`;
const PINK = "#F7A8C4", VC = {
  geo: ["Geografía", GREEN, "#fff", () => T(SUN, "side", { hat: "lugares" })], his: ["Historia", ORANGE, INK, () => T(INK, "side", { hat: "romano" })], cie: ["Ciencia", BLUE, "#fff", () => T(MINT, "side", { hat: "atomo" })],
  art: ["Arte y mitos", PINK, INK, () => T(BLUE, "wink", { hat: "boina" })], cin: ["Cine y música", "#151E63", "#fff", () => T(MINT, "pelis")], dep: ["Deportes", PURP, "#fff", () => T(SUN, "side", { hat: "deportes" })], per: ["Perú", "#D02E25", "#fff", () => T(SUN, "side", { hat: "jerga" })]
};
const von = () => Object.keys(VC).filter(k => S.set.vcats.includes(k)), vmd = () => { const n = here().length, m = S.set.vmode; return n < 2 || m === "solo" ? "solo" : m === "equipos" && n >= 4 ? "equipos" : "uno"; }, vteam = () => vmd() === "equipos";
const vname = p => p.t != null ? TEAMS[p.t][0] : p.id ? P(p.id).name : "Tú", vcol = p => p.t != null ? TEAMS[p.t][1] : AV[(p.id ? P(p.id).c : 0) % AV.length];
const vsort = (a, b) => b.ok - a.ok || a.bad - b.bad || a.ms - b.ms, vsec = ms => (ms / 1000).toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " s";
const vstars = d => `<span class="dif" aria-label="Dificultad ${d} de 3">${[1, 2, 3].map(i => `<i class="${i <= d ? "on" : ""}"></i>`).join("")}</span>`;
const VDIF = ["", "Básica", "Intermedia", "Difícil"];
function vdraw() { // misma categoría y dificultad para todos en cada vuelta; nunca la misma pregunta
  const g = S.vg, { c, d } = g.plan[g.r]; S.vused = S.vused || {}; const all = TRI[c].filter(q => q[0] === d && (!q[6] || FOTOS[q[6]])); let free = all.filter(q => !S.vused[q[1]]);
  if (!free.length) { all.forEach(q => delete S.vused[q[1]]); free = all.filter(q => !g.now.includes(q[1])); if (!free.length) free = all; }
  const q = free[Math.floor(Math.random() * free.length)]; S.vused[q[1]] = 1; g.now.push(q[1]); g.q = { t: q[1], a: q[2], o: shuffle(q.slice(2, 6)), img: q[6] || null }; g.ans = null; g.left = S.set.vtime * 1000;
}
let vt, vlast = 0;
function vclock() {
  clearInterval(vt); const g = S.vg; if (!g || g.ans) return; vlast = performance.now(); let sec = Math.ceil(g.left / 1000);
  vt = setInterval(() => {
    if (S.vg !== g || g.ans || S.scr !== "vask") return clearInterval(vt);
    const n = performance.now(); g.left -= n - vlast; vlast = n; const b = $("#vb"); if (b) b.style.transform = `scaleX(${Math.max(0, g.left / (S.set.vtime * 1000))})`;
    const s = Math.max(0, Math.ceil(g.left / 1000)); if (s !== sec) { sec = s; const e = $("#vs"); if (e) e.textContent = s; if (s && s <= 5) { SND.tick(s); buzz(12); } }
    if (g.left <= 0) vanswer(null, true);
  }, 50);
}
function vanswer(v, late) {
  const g = S.vg; if (g.ans) return; clearInterval(vt); if (!late) g.left -= performance.now() - vlast; const full = S.set.vtime * 1000, p = g.parts[g.i], ok = v === g.q.a, none = v == null, ms = none ? full : Math.min(full, Math.max(0, full - g.left));
  g.ans = { v, late: !!late, ok, ms }; none ? p.pass++ : ok ? p.ok++ : p.bad++; p.ms += ms; if (g.solo) { g.log.push({ t: g.q.t, a: g.q.a, v, ok }); g.run = ok ? (g.run || 0) + 1 : 0; }
  if (late) SND.tiempo(); else none ? SND.skip() : ok ? SND.ok() : SND.bad(); buzz(ok ? 40 : [100, 50, 100]); save(); draw(); vfesta(ok, none);
}
const vfesta = (ok, none) => { AN.late(".vo .si", ok ? 0 : 260, 1.06, 420); if (ok) { AN.chispas(AN.rect(".vo .si svg") || AN.rect(".vo .si"), [SUN, MINT, "#fff"], { n: 16, r: 90 }); if (S.vg && S.vg.solo && S.vg.run > 2 && S.scr === "vask") { SND.en(260, "corona"); AN.late(".run", 200, 1.35); } } else if (!none) AN.tiembla(".vo .no", 0, 8, 420); };
LL["r:trivia:respuesta"] = () => { const y = RS.d.yoR; vfesta(y && y.ok && !RS.d.nul, !y || y.k == null); };
// Si salen de la app a media pregunta, se cambia por otra: ni castigo ni ayuda de internet
const vswap = () => { const g = S.vg; if (!g || S.scr !== "vask" || g.ans) return; clearInterval(vt); vdraw(); S.scr = "vready"; g.swap = 1; save(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && S.scr === "vask") { vswap(); draw(); } });
const vmini = () => { const r = [...S.vg.parts].sort(vsort).slice(0, 4); return `<div class="rank small">${r.map(p => `<div>${T(vcol(p), "side", { cls: "av" })}<span>${esc(vname(p).replace("Equipo ", "").replace(/^./, x => x.toUpperCase()))}</span><strong>${p.ok}</strong></div>`).join("")}</div>`; };

function vsolo() {
  const g = S.vg, p = g.parts[0], n = g.plan.length, b = g.best, x = p.ok / n; theme(FON); stayOn(false);
  const ac = k => `${k} ${k === 1 ? "acierto" : "aciertos"}`, tt = x === 1 ? "¡Perfecto!" : x >= .8 ? "¡Qué nivel!" : x >= .5 ? "¡Bien jugado!" : "¡Tú puedes más!";
  const why = !b ? "Es tu primera marca. ¡Ahora supérala!" : g.neu ? (p.ok > b.ok ? `¡Nuevo récord! El anterior era de ${ac(b.ok)}.` : p.bad < b.bad ? "¡Nuevo récord! Mismos aciertos con menos errores." : "¡Nuevo récord! Mismo puntaje en menos tiempo.") : vsort(p, b) === 0 ? "Igualaste tu récord." : p.ok === b.ok ? `Estuviste cerca: tu récord tiene ${b.bad < p.bad ? "menos errores" : "menos tiempo"}.` : `Tu récord es de ${ac(b.ok)}.`;
  app.innerHTML = `<div class="full" style="--bg:${FON};--fg:${INK}"><div class="turn vfin"><div class="pop">${T(RED, x >= .5 ? "yay" : "wink", { arms: x >= .5 ? "up" : "wave", hat: "birrete" })}</div><h1 class="big" style="font-size:clamp(36px,10.500vw,54px)">${tt}</h1><p class="vbig"><b>${p.ok}</b> de ${n}</p><p class="te" style="font-size:19px">${why}</p></div>
    <div class="vseg">${g.log.map(l => `<i class="${l.ok ? "si" : l.v == null ? "" : "no"}"></i>`).join("")}</div>
    <div class="vst"><div><b>${p.bad}</b><span>${p.bad === 1 ? "error" : "errores"}</span></div><div><b>${p.pass}</b><span>sin responder</span></div><div><b>${vsec(p.ms)}</b><span>en total</span></div></div>
    <button class="btn white sm" data-a="vlog">Ver mis respuestas</button>${endBtns("vstart", "Otra partida", "vsetup")}</div>`;
}
SH.vlog = () => open("vlog", "Mis respuestas", `<div class="vlg">${S.vg.log.map(l => `<div><i class="${l.ok ? "si" : l.v == null ? "" : "no"}">${I(l.ok ? IC.ok : IC.x, 20)}</i><p>${esc(l.t)}<b>${esc(l.a)}</b>${l.ok ? "" : `<span>${l.v == null ? "Sin responder" : `Marcaste ${esc(l.v)}`}</span>`}</p></div>`).join("")}</div><button class="btn ink" data-a="close">Cerrar</button>`);
Object.assign(SCR, {
  vsetup() {
    const s = S.set, n = here().length, on = von(), eq = vteam(), md = vmd(), solo = md === "solo"; if (eq) fixTeams(); const who = eq ? S.teams.length : solo ? 1 : n, total = who * s.vn;
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Trivia</h1></div>${helpBtn("vhow")}${modoSeg("trivia", "Solo, por turnos o en equipos.")}
      ${enSala("trivia") ? rpanel("trivia", "birrete", `<section class="sec">${RJ.trivia.cats()}</section><section class="sec opts">${RJ.trivia.conf(rcget("trivia"), "rcs0")}</section>`, RJ.trivia.falta()) : `<section class="sec"><h2>Categorías <button class="link" data-a="vall">${on.length === 7 ? "Quitar todas" : "Elegir todas"}</button></h2><div class="cats">${Object.entries(VC).map(([k, [nm, bg, fg, f]]) => `<button class="cat" style="--bg:${bg};--fg:${fg}" data-a="vcat" data-v="${k}" aria-pressed="${on.includes(k)}">${f()}<b>${nm}</b><i>${I(IC.ok, 18, INK)}</i></button>`).join("")}</div></section>
      <section class="sec opts"><div><span class="lb">Se juega</span><div class="seg">${[["solo", "Solo"], ["uno", "Cada uno"], ["equipos", "Equipos"]].map(([v, l]) => `<button data-a="vmode" data-v="${v}" aria-pressed="${md === v}">${l}</button>`).join("")}</div></div>
        ${eq && n >= 6 ? `<div><span class="lb">Cuántos equipos</span>${seg("nt", [2, 3, 4].filter(x => x * 2 <= n).map(x => [x, x]))}</div>` : ""}
        <div><span class="lb">${solo ? "Cuántas preguntas" : `Preguntas para cada ${eq ? "equipo" : "uno"}`}</span>${seg("vn", [[5, 5], [10, 10], [15, 15]])}</div>
        <div><span class="lb">Tiempo para responder</span>${seg("vtime", [[15, "15 s"], [20, "20 s"], [30, "30 s"]])}</div></section>
      ${eq ? `<section class="sec"><h2>Equipos <button class="link" data-a="mix">Mezclar</button></h2>${S.teams.map((t, i) => `<div class="team" style="--bg:${TEAMS[i][1]};--fg:${TEAMS[i][2]}"><h3>${TEAMS[i][0]}</h3><div class="chips">${t.map(id => `<button class="chip" data-a="move" data-v="${id}" data-t="${i}">${av(P(id))}<span>${esc(P(id).name)}</span></button>`).join("") || `<span class="none">Sin jugadores</span>`}</div></div>`).join("")}<p style="margin-top:10px">Toca un nombre para cambiarlo de equipo.</p></section>` : ""}
      <div class="foot"><button class="btn" data-a="vstart" aria-disabled="${!on.length}">${on.length ? `Empezar, ${total} preguntas` : "Elige una categoría"}</button></div>`}</div>`;
  },
  vready() {
    if (S.vg.solo) { theme(FON); stayOn(true); const g = S.vg; app.innerHTML = `<div class="full" style="--bg:${FON};--fg:${INK}"><div class="top"><button class="ico dk" data-a="vquit" aria-label="Salir">${I(IC.x)}</button></div><div class="turn"><div class="pop">${T(BLUE, "wink", { hat: "birrete" })}</div><h1 class="big" style="margin-top:8px">En pausa</h1><p>Vas en la pregunta ${g.r + 1} de ${g.plan.length}. Te daremos una nueva al volver.</p></div><button class="btn" data-a="vgo">Continuar</button></div>`; return; }
    const g = S.vg, p = g.parts[g.i], { c, d } = g.plan[g.r], bg = vcol(p), fg = lightBg(bg) ? INK : "#fff", m = p.t != null ? g.teams[p.t] : null; theme(bg); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="vquit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span><b>Vuelta ${g.r + 1} de ${g.plan.length}</b></div>
      <div class="turn"><div class="pop">${VC[c][3]().replace("<svg", `<svg style="background:${VC[c][1]};border-radius:34px;padding:18px 14px 0"`)}</div><p class="te">${VC[c][0]}</p><div class="dl">${vstars(d)}<b>${VDIF[d]}</b></div><h1 class="big" style="margin-top:8px">${esc(vname(p))}</h1><p>${m ? `Responde ${esc(P(m[g.r % m.length]).name)}. Su equipo puede ayudar.` : "Te toca responder."}${g.swap ? " Cambiamos la pregunta porque salieron de la app." : ""}</p></div>
      ${g.r ? vmini() : ""}<button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="vgo">Ver la pregunta</button></div>`;
  },
  vask() {
    const g = S.vg, p = g.parts[g.i], { c, d } = g.plan[g.r], [nm, bg, fg] = VC[c], a = g.ans, s = Math.max(0, Math.ceil(g.left / 1000)); theme(bg);
    app.innerHTML = `<div class="full vq" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="vquit" aria-label="Salir">${I(IC.x)}</button>${g.solo ? `<div class="vh"><b>${nm} ${vstars(d)}</b><span>${g.r + 1} de ${g.plan.length}</span></div>` : `<b style="flex:1;font-size:19px">${esc(vname(p))}</b>`}<b class="vs" id="vs">${a ? vsec(a.ms) : s}</b></div>
      <div class="vbar"><i id="vb" style="transform:scaleX(${Math.max(0, g.left / (S.set.vtime * 1000))})"></i></div>
      <div class="vt">${g.q.img ? `<div class="tile">${(f => `<i class="im" style="background-image:url(hojas/${f.h}.webp);background-position:${f.i % 3 * 50}% ${(f.i / 3 | 0) * 50}%"></i>`)(FOTOS[g.q.img])}</div>` : ""}<h1>${esc(g.q.t)}</h1></div>
      <div class="vo">${g.q.o.map((o, i) => `<button data-a="vans" data-v="${i}" ${a ? "disabled" : ""} class="${a ? (o === g.q.a ? "si" : o === a.v ? "no" : "nn") : ""}"><span>${esc(o)}</span>${a && o === g.q.a ? I(IC.ok, 26) : a && o === a.v ? I(IC.x, 26) : ""}</button>`).join("")}</div>
      ${a ? `<div class="vm"><b>${a.ok ? "¡Correcto!" : a.late ? "Se acabó el tiempo" : a.v == null ? (g.solo ? "Pasaste" : "Pasó") : "Incorrecto"}</b>${g.solo ? (a.ok && g.run > 1 ? `<span class="run">${g.run} seguidas</span>` : "") : `<button class="link" style="color:inherit" data-a="vnull">Anular y cambiar</button>`}</div><button class="btn ${c === "his" || c === "art" ? "ink" : "sun"}" data-a="vnext">${g.i + 1 < g.parts.length ? `Sigue ${esc(vname(g.parts[g.i + 1]))}` : g.r + 1 < g.plan.length ? (g.solo ? "Siguiente" : "Siguiente vuelta") : g.solo ? "Ver resultado" : "Ver quién ganó"}</button>` : `<button class="btn white sm" data-a="vpass">Paso</button>`}</div>`;
    if (!a) vclock();
  },
  vend() {
    if (S.vg.solo) return vsolo();
    const g = S.vg, r = [...g.parts].sort(vsort), a = r[0], b = r[1], tie = vsort(a, b) === 0, c = vcol(a); theme(FON); stayOn(false);
    const why = tie ? "Empate total: mismos aciertos, errores y tiempo." : a.ok > b.ok ? `Ganó con ${a.ok} ${a.ok === 1 ? "acierto" : "aciertos"}.` : a.bad < b.bad ? "Empataron en aciertos. Decidió quien falló menos." : "Empataron en aciertos y errores. Decidió el tiempo.";
    app.innerHTML = `<div class="full" style="--bg:${FON};--fg:${INK}"><div class="turn" style="flex:none;padding-top:8px"><div class="pop">${T(c, "yay", { arms: "up", hat: c === INK ? "mias" : "birrete" })}</div><h1 class="big" style="font-size:clamp(36px,10.500vw,54px)">${tie ? "¡Empate!" : `¡Ganó ${esc(vname(a).replace("Equipo", "el equipo"))}!`}</h1><p class="te" style="font-size:21px">${why}</p></div>
      <div class="rows lt" style="margin-top:18px">${r.map((p, i) => `<div><strong style="width:1.3em;text-align:center">${i + 1}</strong>${T(vcol(p), i ? "side" : "yay", { cls: "av" })}<div class="nm"><b>${esc(vname(p))}</b><span>${p.bad} ${p.bad === 1 ? "error" : "errores"}, ${p.pass} sin responder, ${vsec(p.ms)}</span></div><strong style="font-size:28px">${p.ok}</strong></div>`).join("")}</div>${endBtns("vstart", "Revancha", "vsetup")}</div>`;
  }
});
SH.vhow = () => open("vhow", "Cómo se juega", `<div class="how vhw">
    <section><h3>En todos los modos</h3><p>Elige la respuesta correcta entre cuatro antes de que se acabe el tiempo. <b>Paso</b> no cuenta como error, pero gasta el tiempo completo. Si sales de la app a media pregunta, te toca otra.</p></section>
    <section>${T(MINT, "side", { hat: "birrete" })}<div><h3>Solo</h3><p>Las preguntas salen una tras otra y juegas contra <b>tu récord</b>. Hay uno por cada cantidad de preguntas y tiempo.</p></div></section>
    <section>${T(BLUE, "side", { arms: "wave" })}<div><h3>Cada uno</h3><p>Responden <b>por turnos</b>. En cada vuelta, a todos les toca la misma categoría y dificultad, con preguntas distintas.</p></div></section>
    <section><span class="vduo">${T(RED, "side")}${T(BLUE, "wink")}</span><div><h3>Equipos</h3><p>Igual que Cada uno, pero por equipo. En cada vuelta responde <b>alguien distinto</b> y su equipo puede ayudar.</p></div></section>
    <section>${T(PURP, "yay", { arms: "wave" })}<div><h3>Varios celulares</h3><p>Todos responden <b>la misma pregunta a la vez</b>. Acertar da entre 500 y 1000 puntos: mientras más rápido, más. Gana quien suma más puntos. Si alguien se va, los demás votan si siguen: el empate termina la partida, y también si no llegan al mínimo.</p></div></section>
    <section>${T(GREEN, "up", { arms: "up" })}<div><h3>Quién gana en un solo celular</h3><p>Más <b>aciertos</b>. Si empatan, menos <b>errores</b>. Si siguen igual, menos <b>tiempo</b>. El récord se decide igual.</p></div></section>
    <section><h3>¿Pregunta discutida?</h3><p>En Cada uno y Equipos, <b>Anular y cambiar</b> la reemplaza por otra.</p></section></div><button class="btn ink" data-a="close">Entendido</button>`);
Object.assign(A, {
  trivia: () => { if (enSala("trivia")) rwake(); go("vsetup"); },
  vmode: v => { const n = here().length; if (v === "uno" && n < 2) return toast("Marca al menos 2 jugadores en el inicio"); if (v === "equipos" && n < 4) return toast("Para equipos, marca al menos 4 jugadores"); S.set.vmode = v; keep(); },
  vsetup: () => { S.vg = null; go("vsetup"); }, vhow: () => SH.vhow(), vcat: v => { const c = S.set.vcats; S.set.vcats = c.includes(v) ? c.filter(x => x !== v) : [...c, v]; keep(); }, vall: () => { S.set.vcats = von().length === 7 ? [] : Object.keys(VC); keep(); },
  vstart: () => {
    const solo = vmd() === "solo"; if (!von().length) return toast("Elige al menos una categoría"); const eq = vteam(); if (eq) { fixTeams(); if (S.teams.some(t => !t.length)) { toast("Cada equipo necesita al menos 1 jugador"); if (S.scr !== "vsetup") go("vsetup"); return; } }
    wake(); bigScreen(); const z = { ok: 0, bad: 0, pass: 0, ms: 0 }, D = [1, 2, 2, 3, 2, 1, 2, 3, 1, 3], plan = []; let cs = []; for (let i = 0; i < S.set.vn; i++) { if (!cs.length) cs = shuffle(von()); plan.push({ c: cs.pop(), d: D[i % D.length] }); }
    S.vg = { parts: shuffle(eq ? S.teams.map((_, t) => ({ t, ...z })) : solo ? [{ id: 0, ...z }] : here().map(p => ({ id: p.id, ...z }))), teams: eq ? S.teams.map(t => [...t]) : null, plan, solo, log: [], r: 0, i: 0, now: [] }; for (const h in HOJAS) if (/^(tri-|deportes-[134]|acciones-2)/.test(h) && !pre[h]) (pre[h] = new Image()).src = `hojas/${h}.webp`; vdraw();
    if (!solo) return go("vready"); // solo: directo a la primera pregunta, apenas cargue su imagen
    const g = S.vg, f = FOTOS[g.q.img], im = f && pre[f.h]; Promise.race([im && im.decode ? im.decode().catch(() => 0) : 0, new Promise(ok => setTimeout(ok, 1200))]).then(() => { if (S.vg === g && S.scr === "vsetup" || S.vg === g && S.scr === "vend") { SND.n(); go("vask"); } });
  },
  vlog: () => SH.vlog(), vgo: () => { wake(); S.vg.swap = 0; SND.n(); go("vask"); }, vans: v => vanswer(S.vg.q.o[+v]), vpass: () => vanswer(null),
  vnull: () => { const g = S.vg, a = g.ans, p = g.parts[g.i]; if (!a) return; a.v == null ? p.pass-- : a.ok ? p.ok-- : p.bad--; p.ms = Math.max(0, p.ms - a.ms); vdraw(); go("vready"); },
  vnext: () => { const g = S.vg; if (!g.ans) return; if (++g.i >= g.parts.length) { g.i = 0; g.r++; g.now = []; } if (g.r >= g.plan.length) {
      if (g.solo) { const p = g.parts[0], k = [p.id, g.plan.length, S.set.vtime].join("-"), B = S.vbest = S.vbest || {}; g.best = B[k] || null; g.neu = !g.best || vsort(p, g.best) < 0; if (g.neu) B[k] = { ok: p.ok, bad: p.bad, ms: p.ms }; go("vend"); return p.ok && g.neu ? gana() : p.ok * 2 >= g.plan.length ? gana(.6) : SND.empate(); }
      go("vend"); return gana();
    } vdraw(); g.solo ? (SND.n(), go("vask")) : go("vready"); },
  vquit: () => { if (S.scr === "vask" && !S.vg.ans) { vswap(); draw(); } open("vquit", "¿Terminar la partida?", `<p>Se perderán los puntos de esta partida.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="vbye">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`); },
  vbye: () => { shutSheet(); stayOn(false); A.vsetup(); }
});
if (S.vg && S.vg.solo && !S.vg.log) { S.vg = null; if (S.scr[0] === "v") S.scr = "vsetup"; } // partida a medias de la versión anterior
if (S.vg && S.scr === "vask" && !S.vg.ans) vswap();

/* ================= LOBO ================= */
HAT.lobo = `<g fill="#8A93B8" stroke="#8A93B8" stroke-width="7" stroke-linejoin="round"><path d="M13 49L16 1L46 34L26 36z"/><path d="M107 49L104 1L74 34L94 36z"/></g><g fill="#5A638F" stroke="#5A638F" stroke-width="4" stroke-linejoin="round"><path d="M22 27L22 12L33 26z"/><path d="M98 27L98 12L87 26z"/></g><g fill="#8A93B8" stroke="#8A93B8" stroke-width="4" stroke-linejoin="round"><path d="M14 46L-2 55L9 59L-3 70L11 72L8 82L30 80z"/><path d="M106 46L122 55L111 59L123 70L109 72L112 82L90 80z"/><path d="M47 33L51 21L57 28L62 16L67 28L73 22L74 33z"/></g>`;
FACE.lobo = () => `<circle cx="35" cy="54" r="10.500" fill="#fff"/><circle cx="85" cy="54" r="10.500" fill="#fff"/><circle cx="38" cy="56" r="5.500" fill="#141A40"/><circle cx="82" cy="56" r="5.500" fill="#141A40"/><path d="M21 44L49 54L49 40L24 38zM99 44L71 54L71 40L96 38z" fill="#8A93B8"/><path d="M24 43L47 52M96 43L73 52" stroke="#5A638F" stroke-width="6.500" stroke-linecap="round"/><path d="M43 68Q43 57 60 57T77 68L75 85Q73 95 60 95T45 85z" fill="#E9ECF6"/><path d="M47 77Q60 85 73 77Q73 91 60 91T47 77z" fill="#D93A30"/><path d="M49.500 79l3.500 7 3.500-5zM70.500 79l-3.500 7-3.500-5z" fill="#fff"/><path d="M51 62Q60 58 69 62Q69 68 60 73Q51 68 51 62z" fill="#141A40"/>`;
const NOCHE = "#0C1236", LR = {
  lobo: ["Lobo", "Cada noche, los lobos eligen a una víctima. De día, disimula.", 0], aldeano: ["Aldeano", "Observa, conversa y descubre a los lobos.", 1],
  vidente: ["Vidente", "Cada noche averigua si alguien es lobo.", 2], bruja: ["Bruja", "Tiene una poción para salvar y otra para eliminar.", 3], cazador: ["Cazador", "Si cae, se lleva a alguien más.", 4],
  cupido: ["Cupido", "La primera noche enamora a dos. Si uno cae, el otro también.", 5], nina: ["Niña", "Puede espiar con disimulo cuando despiertan los lobos.", 6],
  alcalde: ["Alcalde", "Lo eligen todos el primer día. Decide si hay empate.", 7], protector: ["Protector", "Cada noche cuida a alguien, sin repetir seguido.", 8]
};
const lim = (r, cls = "") => { const i = LR[r][2]; return `<i class="lim ${cls}" style="background-position:${i % 3 * 50}% ${(i / 3 | 0) * 50}%"></i>`; };
const LN = id => esc(P(id).name), ly = a => a.length > 1 ? a.slice(0, -1).join(", ") + " y " + a.at(-1) : a[0] || "";
const ladm = () => { const h = here(); return h.find(p => p.id === S.set.ladm) || h[0]; }, lids = () => here().filter(p => p.id !== ladm().id).map(p => p.id);
// Mientras no toquen nada, se usa lo sugerido para esa cantidad de jugadores
const lcfg = () => { const n = lids().length, c = S.set.lcfg; if (c && c.n === n) return c; return S.set.lcfg = { n, w: LOBO.sugLobos(n), esp: LOBO.sugEsp(n), alc: n >= 7 }; };
const lkeep = () => { const g = S.lg; g.h = g.h || []; const { h, ...r } = g; h.push(JSON.stringify({ g: r, scr: S.scr })); if (h.length > 40) h.shift(); };
const lread = (t, end) => `<div class="lsay"><b>Lee en voz alta</b><p>“${t}”</p>${end ? `<p class="end">Al terminar: “${end}”</p>` : ""}</div>`;
const ltop = (g, t) => `<div class="top"><button class="ico dk" data-a="lquit" aria-label="Salir">${I(IC.x)}</button><b style="flex:1;font-size:19px">${t}</b><button class="ico dk" data-a="lundo" aria-label="Deshacer">${I("M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3")}</button><button class="ico dk" data-a="lroles" aria-label="Ver personajes">${I("M4 6h16M4 12h16M4 18h16")}</button></div>`;
const lgrid = (ids, sel, none, a = "lpick") => `<div class="lgr">${ids.map(i => `<button data-a="${a}" data-v="${i}" aria-pressed="${sel.includes(i)}">${av(P(i))}<span>${LN(i)}</span></button>`).join("")}${none ? `<button class="none" data-a="${a}" data-v="0" aria-pressed="${sel.includes(0)}"><span>${none}</span></button>` : ""}</div>`;
const LSTEP = {
  dormir: { say: "Cae la noche en el pueblo. Todos cierren los ojos y den palmaditas suaves en sus piernas.", tip: "Las palmaditas tapan los ruidos. Baja el brillo y quédate siempre en tu sitio." },
  cupido: { say: "Cupido, abre los ojos y señala a dos personas para enamorarlas.", end: "Cupido, cierra los ojos.", tip: "Marca a dos. Cupido puede elegirse." },
  amor: { say: "Voy a tocar el hombro de los dos enamorados. Abran los ojos y mírense.", end: "Enamorados, cierren los ojos." },
  protector: { say: "Protector, abre los ojos y señala a quién cuidas esta noche.", end: "Protector, cierra los ojos.", none: "A nadie" },
  lobo: { say: "Lobos, abran los ojos. Pónganse de acuerdo en silencio y señalen a su víctima.", end: "Lobos, cierren los ojos.", none: "No se decidieron" },
  bruja: { say: "Bruja, abre los ojos. Te muestro a quién atacaron. ¿Usas alguna poción?", end: "Bruja, cierra los ojos." },
  vidente: { say: "Vidente, abre los ojos y señala a quién quieres investigar.", end: "Vidente, cierra los ojos.", none: "A nadie" }
};
const lsel = g => { const p = g.pasos[g.s]; return p === "cupido" ? g.no.c : p === "protector" ? g.mk ? [g.no.p ?? 0] : [] : p === "lobo" ? g.mk ? [g.no.w ?? 0] : [] : p === "vidente" ? g.mk ? [g.no.v ?? 0] : [] : []; };
const lhist = g => g.log.map(e => {
  if (e.t === "voto") return `<li><b>Día ${e.n}</b>${e.id == null ? "El pueblo no sacó a nadie." : `El pueblo sacó a ${LN(e.id)}, ${LR[g.rol[e.id]][0].toLowerCase()}.`}</li>`;
  if (e.t === "caza") return `<li><b>Cazador</b>${LN(e.c)} ${e.id == null ? "no disparó." : `se llevó a ${LN(e.id)}, ${LR[g.rol[e.id]][0].toLowerCase()}.`}</li>`;
  const x = []; if (e.c && e.c.length) x.push(`Cupido enamoró a ${LN(e.c[0])} y ${LN(e.c[1])}.`);
  x.push(e.w == null ? "Los lobos no eligieron a nadie." : `Los lobos atacaron a ${LN(e.w)}.`); if (e.w != null && e.p === e.w) x.push("El protector lo impidió."); else if (e.p != null) x.push(`El protector cuidó a ${LN(e.p)}.`);
  if (e.h) x.push(`La bruja salvó a ${LN(e.w)}.`); if (e.x != null) x.push(`La bruja eliminó a ${LN(e.x)}.`); if (e.v != null) x.push(`La vidente investigó a ${LN(e.v)}, que ${g.rol[e.v] === "lobo" ? "sí" : "no"} era lobo.`);
  return `<li><b>Noche ${e.n}</b>${x.join(" ")}</li>`;
}).join("");
let lck;
function lclock() {
  clearInterval(lck); const g = S.lg; if (!g || !S.set.ltime || !g.on || g.left <= 0) return; let t = performance.now(), sec = -1;
  lck = setInterval(() => {
    if (S.scr !== "ltalk" || S.lg !== g || !g.on) return clearInterval(lck);
    const n = performance.now(); g.left = Math.max(0, g.left - (n - t)); t = n; const c = $("#clk"), k = Math.ceil(g.left / 1000);
    if (k !== sec) { sec = k; if (c) { c.textContent = mmss(g.left); c.classList.toggle("low", k <= 10); } if (k <= 10 && k > 0) SND.tick(k); if (k % 5 === 0) save(); }
    if (g.left <= 0) { clearInterval(lck); SND.tiempo(); buzz([200, 80, 300]); toast("Se acabó el tiempo. ¡A votar!"); draw(); }
  }, 200);
}
const lgo = f => {
  const g = S.lg; g.mk = false; g.sel = null;
  if (f === "noche") { LOBO.noche(g); SND.noche(); return go("lnight"); }
  if (f === "debate") { g.left = S.set.ltime * 1000; g.on = true; return go("ltalk"); }
  if (f === "fin") { go("lend"); return gana(); }
  clearInterval(lck); go({ caza: "lhunt", hereda: "lheir", alcalde: "lmayor" }[f]);
};
// Los lobos se conocen desde el reparto: así, si alguien más abre los ojos de noche, saben que es la niña
const lpack = g => { const o = g.ids.filter(i => g.rol[i] === "lobo" && i !== g.ids[g.i]); return o.length ? `Tu manada: <b>${ly(o.map(LN))}</b>. Si alguien más abre los ojos de noche, no es lobo.` : "Eres el único lobo. Si alguien más abre los ojos contigo, no es lobo."; };
function lshow(h, on) { // reparto: mismo fondo y misma forma para todos, así nada delata
  h.classList.toggle("on", on); const old = $(".front", h); if (old) old.remove(); if (!on) { const b = $("#seen"); if (b) b.style.visibility = "visible"; return; }
  buzz(20); const g = S.lg, r = g.rol[g.ids[g.i]], d = document.createElement("div"); d.className = "front lfr"; d.innerHTML = `${lim(r, "big")}<h1>${LR[r][0]}</h1><p>${r === "lobo" ? lpack(g) : LR[r][1]}</p>`; h.append(d);
}
const lpickScr = (g, t, say, tip, r, ids, none, btn, act) => { const s = g.sel; theme(SUN); app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}">${ltop(g, t)}
  <div class="lhd">${lim(r)}${lread(say)}</div><p class="ltip">${tip}</p>${lgrid(ids, s == null ? [] : [s], none, "lmarca")}<div class="stick" style="background:linear-gradient(rgba(255,197,49,0),${SUN} 34%)"><button class="btn" data-a="${act}" aria-disabled="${s == null}">${s == null ? "Elige a alguien" : btn(s)}</button></div></div>`; };

Object.assign(SCR, {
  lsetup() {
    const n = lids().length, c = lcfg(), adm = ladm(), al = n - c.w - c.esp.length, mx = LOBO.maxLobos(n), sug = c.w === LOBO.sugLobos(n) && [...c.esp].sort().join() === [...LOBO.sugEsp(n)].sort().join() && c.alc === (n >= 7), ok = al >= 0;
    const row = k => { const on = k === "alcalde" ? c.alc : c.esp.includes(k); return `<button data-a="lesp" data-v="${k}" aria-pressed="${on}">${lim(k)}<span><b>${LR[k][0]}</b><em>${LR[k][1]}</em></span><i class="ck">${I(IC.ok, 20)}</i></button>`; };
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Lobo</h1></div>${helpBtn("lhow")}
      <section class="sec"><h2>¿Quién administra?</h2><p style="margin:-6px 0 12px">Maneja el celular y guía la noche. Lo sabe todo, así que no recibe personaje.</p><div class="chips lch">${here().map(p => `<button class="chip" data-a="ladmin" data-v="${p.id}" aria-pressed="${p.id === adm.id}">${av(p)}<span>${esc(p.name)}</span></button>`).join("")}</div></section>
      <section class="sec opts"><div><span class="lb">Lobos entre ${n} jugadores</span><div class="seg">${[1, 2, 3, 4].map(v => `<button data-a="lwolf" data-v="${v}" aria-pressed="${c.w === v}" ${v > mx ? 'class="dis"' : ""}>${v}</button>`).join("")}</div></div></section>
      <section class="sec"><h2>Personajes <button class="link" data-a="lsug">${sug ? "Es lo sugerido" : "Usar lo sugerido"}</button></h2><div class="lro">${["vidente", "cazador", "bruja", "nina", "cupido", "protector", "alcalde"].map(row).join("")}</div>
        <p class="lsum ${ok ? "" : "bad"}">${ok ? `<b>En juego:</b> ${ly([`${c.w} ${c.w === 1 ? "lobo" : "lobos"}`, ...c.esp.map(k => LR[k][0].toLowerCase()), ...(al ? [`${al} ${al === 1 ? "aldeano" : "aldeanos"}`] : [])])}.` : `Hay más personajes que jugadores. Quita ${-al}.`}</p></section>
      <section class="sec opts"><div><span class="lb">Cuando alguien cae, su personaje</span>${seg("lver", [[true, "Se revela"], [false, "Queda en secreto"]])}</div>
        <div><span class="lb">Tiempo para debatir</span>${seg("ltime", [[120, "2 min"], [180, "3 min"], [300, "5 min"], [0, "Libre"]])}</div></section>
      <div class="foot"><button class="btn" data-a="lstart" aria-disabled="${!ok}">${ok ? "Repartir personajes" : "Sobran personajes"}</button></div></div>`;
  },
  lpass() {
    const g = S.lg, p = P(g.ids[g.i]), bg = AV[p.c % AV.length], fg = lightBg(bg) ? INK : "#fff"; theme(bg);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="lquit" aria-label="Salir">${I(IC.x)}</button><span style="flex:1"></span><b>${g.i + 1} de ${g.ids.length}</b></div>
      <div class="secret" id="hold" role="button" tabindex="0" aria-label="Mantén presionado para ver tu personaje"><div class="back">${T(lightBg(bg) ? INK : SUN, "side")}<h1 class="big">${esc(p.name)}</h1><p>Mantén presionado aquí para ver tu personaje. Que nadie más mire.</p></div></div>
      <div style="padding-top:16px"><button class="btn ${bg === SUN ? "ink" : "sun"}" id="seen" data-a="lseen" style="visibility:hidden">${g.i + 1 < g.ids.length ? `Pasar a ${LN(g.ids[g.i + 1])}` : `Entregar a ${LN(g.adm)}`}</button></div></div>`;
  },
  ladmin() {
    const g = S.lg, p = P(g.adm); theme(NOCHE); stayOn(true);
    app.innerHTML = `<div class="full lnk" style="--bg:${NOCHE};--fg:#fff"><div class="top"><button class="ico dk" data-a="lquit" aria-label="Salir">${I(IC.x)}</button></div><div class="turn"><div class="pop">${T(onInk(p), "side", { hat: "mias", arms: "wave" })}</div><p class="te">Administra</p><h1 class="big">${esc(p.name)}</h1><p>Desde ahora el celular es solo tuyo. Siéntate donde nadie vea la pantalla.</p><p>La app te dirá qué leer y qué tocar.</p></div><button class="btn sun" data-a="lgo" data-v="noche">Empezar la primera noche</button></div>`;
  },
  lnight() {
    const g = S.lg, k = g.pasos[g.s], d = LSTEP[k], o = g.no; theme(NOCHE); stayOn(true);
    const rol = k === "amor" ? "cupido" : LR[k] ? k : null, vivo = !rol || k === "amor" || LOBO.hay(g, rol), who = rol && k !== "amor" ? LOBO.quien(g, rol).filter(i => !g.out.includes(i)) : [];
    let body = "", btn = "Continuar", off = false;
    if (k === "dormir") body = `<div class="lmoon"><div>${lim("lobo")}</div></div><p class="ltip">${d.tip}</p>`;
    else if (k === "amor") body = `<div class="lbig">${g.no.c.map(i => `<span>${av(P(i))}<b>${LN(i)}</b></span>`).join("")}</div><p class="ltip">Toca el hombro de cada uno. Se conocen entre sí, pero no saben qué personaje tiene el otro.</p>`;
    else if (!vivo) body = `<p class="ltip ghost">Ya no está en juego, pero nadie lo sabe. Lee igual, espera unos segundos y continúa.</p>`;
    else if (k === "bruja") {
      const v = LOBO.opciones(g, "veneno");
      body = `<div class="lvic">${o.w == null ? "<b>Esta noche no hubo víctima</b>" : `<span>Víctima</span>${av(P(o.w))}<b>${LN(o.w)}</b>`}</div>${o.w == null || (!g.sana && !g.mata) ? "" : `<p class="ltip" style="margin-top:-4px">Muéstrasela señalando, sin decir su nombre.</p>`}
        <div class="lpo"><button class="gr" data-a="lheal" aria-pressed="${o.h}" ${g.sana && o.w != null ? "" : "disabled"}><b>Salvar</b><span>${!g.sana ? "Ya la usó" : o.w == null ? "No hace falta" : `Poción verde para ${LN(o.w)}`}</span></button><button class="rd" data-a="lpoi" aria-pressed="${!!g.pz}" ${g.mata ? "" : "disabled"}><b>Eliminar</b><span>${g.mata ? o.x != null ? `Poción roja para ${LN(o.x)}` : "Poción roja" : "Ya la usó"}</span></button></div>
        ${g.pz ? lgrid(v, o.x == null ? [] : [o.x], "", "lvenom") : ""}${!g.sana && !g.mata ? `<p class="ltip ghost">Ya no le quedan pociones. Espera unos segundos y continúa.</p>` : ""}`;
      off = g.pz && o.x == null; btn = off ? "Elige a quién eliminar" : o.h || o.x != null ? "Continuar" : "No usa nada, continuar";
    } else {
      const s = lsel(g); body = `${lgrid(LOBO.opciones(g, k), s, d.none)}`; off = k === "cupido" ? s.length < 2 : !s.length; btn = off ? k === "cupido" ? `Faltan ${2 - s.length}`.replace("Faltan 1", "Falta 1") : "Marca lo que señaló" : "Continuar";
      if (k === "lobo") btn = off ? "Marca lo que señalaron" : btn;
      if (k === "vidente" && s.length && s[0]) { const w = g.rol[s[0]] === "lobo"; body = `<div class="lsee ${w ? "si" : ""}"><svg viewBox="0 0 24 24" aria-hidden="true" ${w ? "" : 'style="transform:rotate(180deg)"'}><path d="M7 10v10H4V10zM9 20h8q2 0 2.500-2l1.500-6q.4-2.500-2-2.500h-4.500V5q0-2.500-2-2.500L9 10z" fill="currentColor"/></svg><p><b>${LN(s[0])} ${w ? "es lobo" : "no es lobo"}</b>Responde con el pulgar ${w ? "arriba" : "abajo"}, sin hablar.</p></div>` + body; }
      if (k === "protector" && g.prev != null && !g.out.includes(g.prev)) body += `<p class="ltip">${LN(g.prev)} no sale porque lo cuidó la noche anterior.</p>`;
    }
    const tip = k === "cupido" ? d.tip : k === "lobo" && LOBO.hay(g, "nina") ? `La niña es ${LN(LOBO.quien(g, "nina")[0])}: puede espiar con los ojos entreabiertos, sin señalar. Si los lobos la descubren, pueden elegirla.` : "";
    app.innerHTML = `<div class="full lnk" style="--bg:${NOCHE};--fg:#fff">${ltop(g, `Noche ${g.n}`)}<div class="lpr">${g.pasos.map((_, i) => `<i class="${i <= g.s ? "on" : ""}"></i>`).join("")}</div>
      ${rol ? `<div class="lwho">${lim(rol)}<div><h1>${k === "amor" ? "Enamorados" : k === "lobo" ? who.length > 1 ? "Lobos" : "Lobo" : LR[rol][0]}</h1>${who.length ? `<p>${ly(who.map(LN))}</p>` : ""}</div></div>` : ""}
      ${lread(k === "lobo" && who.length === 1 && !g.ver ? d.say : k === "lobo" && who.length === 1 ? "Lobo, abre los ojos y señala a tu víctima." : d.say, k === "lobo" && who.length === 1 && g.ver ? "Lobo, cierra los ojos." : d.end)}${tip ? `<p class="ltip">${tip}</p>` : ""}${body}
      <div class="stick lst"><button class="btn sun" data-a="lstep" aria-disabled="${!!off}">${k === "dormir" ? "Todos duermen" : g.s + 1 < g.pasos.length ? btn : off ? btn : btn === "Continuar" ? "Que amanezca" : btn.replace("continuar", "que amanezca")}</button></div></div>`;
  },
  lfall() {
    const g = S.lg, f = g.fall, nt = g.de === "noche" && !g.dis, wolf = f.some(x => g.rol[x.id] === "lobo"), bg = !f.length ? MINT : g.ver && wolf ? GREEN : nt ? "#FF9A3D" : RED, fg = lightBg(bg) ? INK : "#fff"; theme(bg);
    const say = !f.length ? (nt ? "Amanece en el pueblo. Abran los ojos. ¡Esta noche no cayó nadie!" : g.dis ? "El cazador bajó su ballesta. No se lleva a nadie." : "El pueblo no se puso de acuerdo. Hoy no sale nadie.") : `${nt ? "Amanece en el pueblo. Abran los ojos. Esta noche " : g.dis ? "El cazador disparó, y " : "El pueblo decidió, y "}${f.length > 1 ? "cayeron" : "cayó"} ${ly(f.map(x => LN(x.id)))}.`;
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}">${ltop(g, nt ? `Amanecer ${g.n}` : `Día ${g.n}`)}
      ${lread(say)}<div class="lfs ${f.length === 1 ? "one" : ""}">${f.length ? f.map(x => `<div class="pop">${g.ver ? lim(g.rol[x.id]) : T(AV[P(x.id).c % AV.length], "meh")}<p><b>${LN(x.id)}</b><span>${g.ver ? `Era ${LR[g.rol[x.id]][0].toLowerCase()}` : "Su personaje queda en secreto"}</span>${x.why === "amor" ? "<em>Cayó por amor: su enamorado ya no está</em>" : ""}</p></div>`).join("") : `<div class="lno">${T(INK, "yay", { arms: "up" })}</div>`}</div>
      <div class="stick" style="background:linear-gradient(transparent,${bg} 34%)"><p class="lq">Quedan ${LOBO.vivos(g).length} jugadores en el pueblo</p><button class="btn ${bg === RED || bg === GREEN ? "sun" : "ink"}" data-a="lsigue">Continuar</button></div></div>`;
  },
  lhunt() { const g = S.lg; lpickScr(g, "El cazador", `${P(g.caza).name} era cazador. Antes de caer, puede llevarse a alguien.`, "Marca a quien señale.", "cazador", LOBO.vivos(g), "No dispara", s => s ? `Se lleva a ${LN(s)}` : "No dispara", "lshoot"); },
  lmayor() { const g = S.lg; lpickScr(g, "Alcalde", "El pueblo necesita alcalde. Su decisión rompe los empates. A la cuenta de tres, señalen a quién quieren.", "Marca al más señalado.", "alcalde", LOBO.vivos(g), "", s => `${LN(s)} es alcalde`, "lcrown"); },
  lheir() { const g = S.lg; lpickScr(g, "Nuevo alcalde", `${P(g.may).name} deja el cargo. Elige a quién le entregas la medalla.`, "Marca a quien señale.", "alcalde", LOBO.vivos(g), "", s => `${LN(s)} es alcalde`, "lcrown"); },
  ltalk() {
    const g = S.lg, z = S.set.ltime && g.left <= 0; theme(BLUE);
    app.innerHTML = `<div class="full" style="--bg:${BLUE};--fg:#fff">${ltop(g, `Día ${g.n}`)}<div class="turn ltk"><p class="te">¿Quién es lobo?</p>${S.set.ltime ? `<div class="clock ${g.left <= 1e4 ? "low" : ""}" id="clk">${mmss(g.left)}</div>` : ""}
      <p>${z ? "Se acabó el tiempo. Es hora de votar." : "Debatan, acusen y defiéndanse. Los que cayeron no pueden hablar."}</p>${S.set.ltime && !z ? `<button class="btn white sm" style="width:auto;padding:8px 24px" data-a="lhold">${g.on ? "Pausar" : "Seguir"}</button>` : ""}</div>
      <div class="lal">${LOBO.vivos(g).map(i => `<span>${av(P(i))}${LN(i)}${g.may === i ? "<b>Alcalde</b>" : ""}</span>`).join("")}</div><div class="stick" style="background:linear-gradient(rgba(47,91,234,0),${BLUE} 34%)"><button class="btn sun" data-a="lvote">Votar</button></div></div>`;
    lclock();
  },
  lvote() { const g = S.lg; lpickScr(g, `Votación ${g.n}`, "A la cuenta de tres, todos señalan a quien creen que es lobo. Uno, dos, ¡tres!", g.may != null ? `Marca al más señalado. Si hay empate, decide ${LN(g.may)}, que es alcalde.` : "Marca al más señalado. Si hay empate, voten otra vez solo entre ellos.", "aldeano", LOBO.vivos(g), "Nadie sale hoy", s => s ? `Sale ${LN(s)}` : "Nadie sale hoy", "lout"); },
  lend() {
    const g = S.lg, w = g.win, bg = w === "pueblo" ? MINT : w === "amor" ? "#F7A8C4" : w === "lobos" ? NOCHE : SUN, fg = bg === NOCHE ? "#fff" : INK, win = LOBO.ganaron(g); theme(bg); stayOn(false);
    const why = { pueblo: "No queda ningún lobo en el pueblo.", lobos: "Ya son tantos como el resto. El pueblo es suyo.", amor: `${LN(g.lov[0])} y ${LN(g.lov[1])} quedaron solos, contra todos.`, nadie: "No quedó nadie en pie." }[w], ord = [...win, ...g.ids.filter(i => !win.includes(i))];
    app.innerHTML = `<div class="full ${bg === NOCHE ? "lnk" : ""}" style="--bg:${bg};--fg:${fg}"><div class="turn" style="flex:none;padding-top:8px"><div class="pop lwin">${w === "amor" ? lim("cupido") : w === "lobos" ? lim("lobo") : lim("aldeano") + (w === "pueblo" ? lim("vidente") : "")}</div><h1 class="big" style="font-size:clamp(34px,10vw,52px)">${{ pueblo: "¡Gana el pueblo!", lobos: "¡Ganan los lobos!", amor: "¡Gana el amor!", nadie: "¡No gana nadie!" }[w]}</h1><p class="te" style="font-size:20px">${why}</p></div>
      <div class="rows lt" style="margin-top:14px;color:${INK}">${ord.map(i => `<div class="${win.includes(i) ? "" : "lose"}">${lim(g.rol[i])}<div class="nm"><b>${LN(i)}</b><span>${LR[g.rol[i]][0]}${g.lov.includes(i) ? ", con enamorado" : ""}${g.out.includes(i) ? "" : ", sigue en pie"}</span></div>${win.includes(i) ? `<strong>Ganó</strong>` : ""}</div>`).join("")}</div>
      <button class="btn white sm" style="margin-top:14px" data-a="llog">Ver qué pasó cada noche</button>${endBtns("lagain", "Otra partida", "lsetup")}</div>`;
  }
});
SH.lhow = () => open("lhow", "Cómo se juega", `<div class="how vhw lhw">
    <section><h3>La idea</h3><p>Hay lobos escondidos entre los aldeanos. Una persona <b>administra</b>: maneja el celular, lo sabe todo y no recibe personaje.</p></section>
    <section><h3>Reparto</h3><p>El celular pasa una sola vez para que cada uno vea su personaje. Luego se queda con quien administra.</p></section>
    <section>${lim("lobo")}<div><h3>De noche</h3><p>Todos cierran los ojos. La app dice a quién llamar y qué leer. Los lobos, que <b>se conocen desde el reparto</b>, eligen a una <b>víctima</b> y los personajes especiales actúan señalando, en silencio.</p></div></section>
    <section>${lim("aldeano")}<div><h3>De día</h3><p>Se anuncia quién cayó, debaten y <b>votan señalando</b>. El más señalado sale. Los que salen ya no hablan.</p></div></section>
    <section><h3>Quién gana</h3><p><b>El pueblo</b>, si saca a todos los lobos. <b>Los lobos</b>, cuando son tantos como el resto.</p></section>
    ${["vidente", "cazador", "bruja", "nina", "protector", "alcalde"].map(k => `<section>${lim(k)}<div><h3>${LR[k][0]}</h3><p>${{ bruja: "Tiene una poción para salvar a la víctima y otra para eliminar a alguien. Cada una se usa una sola vez.", nina: "Puede espiar con los ojos entreabiertos cuando despiertan los lobos, sin señalar. No puede hacerse pasar por uno: ellos ya saben quiénes son. Si la descubren, pueden elegirla.", alcalde: "Lo eligen el primer día y rompe los empates. Si cae, nombra a otro. Es un cargo: también tiene su personaje secreto." }[k] || LR[k][1]}</p></div></section>`).join("")}
    <section>${lim("cupido")}<div><h3>Cupido y los enamorados</h3><p>La primera noche enamora a dos, que se conocen entre sí. Si uno cae, el otro también. Si uno es lobo y el otro no, solo ganan <b>quedando los dos al final</b>.</p></div></section></div><button class="btn ink" data-a="close">Entendido</button>`);
Object.assign(A, {
  lobo: () => { if (here().length < 6) { toast(S.players.length > 5 ? "Marca al menos 6: 5 jugadores y quien administra" : "Agrega al menos 6: 5 jugadores y quien administra"); if (S.players.length < 6) A.people(); return; } if (here().length > 19) return toast("Máximo 19: 18 jugadores y quien administra"); if (!pre.lobo) (pre.lobo = new Image()).src = "hojas/lobo.webp"; go("lsetup"); },
  lsetup: () => { S.lg = null; if (here().length < 6) return A.home(); go("lsetup"); }, lhow: () => SH.lhow(), ladmin: v => { S.set.ladm = +v; keep(); },
  lwolf: v => { const n = lids().length; if (+v > LOBO.maxLobos(n)) return toast(`Con ${n} jugadores, máximo ${LOBO.maxLobos(n)} ${LOBO.maxLobos(n) === 1 ? "lobo" : "lobos"}`); lcfg().w = +v; keep(); },
  lesp: k => { const c = lcfg(); if (k === "alcalde") c.alc = !c.alc; else c.esp = c.esp.includes(k) ? c.esp.filter(x => x !== k) : [...c.esp, k]; keep(); }, lsug: () => { S.set.lcfg = null; keep(); },
  lstart: () => { const ids = lids(), c = lcfg(); if (ids.length < c.w + c.esp.length) return toast("Quita algún personaje o agrega jugadores"); wake(); bigScreen(); S.set.ladm = ladm().id; S.lg = { ...LOBO.crear(ids, ladm().id, c.w, c.esp, { alc: c.alc, ver: S.set.lver }, shuffle), i: 0, h: [] }; go("lpass"); },
  lagain: () => { const h = here(), i = h.findIndex(p => p.id === S.lg.adm); if (h.length < 6) return A.home(); S.set.ladm = h[(i + 1) % h.length].id; A.lsetup(); toast(`Ahora administra ${P(S.set.ladm).name}`); },
  lseen: () => { const g = S.lg; if (++g.i < g.ids.length) return go("lpass"); go("ladmin"); },
  lgo: v => { lkeep(); lgo(v); },
  lpick: v => { const g = S.lg, k = g.pasos[g.s], i = +v || null; lkeep(); if (k === "cupido") { const c = g.no.c; if (c.includes(i)) g.no.c = c.filter(x => x !== i); else if (c.length < 2) c.push(i); else g.no.c = [c[1], i]; } else { g.mk = true; g.no[{ protector: "p", lobo: "w", vidente: "v" }[k]] = i; } keep(); },
  lheal: () => { lkeep(); const o = S.lg.no; o.h = !o.h; keep(); }, lpoi: () => { lkeep(); const g = S.lg; g.pz = !g.pz; g.no.x = null; keep(); }, lvenom: v => { lkeep(); const o = S.lg.no; o.x = o.x === +v ? null : +v; keep(); },
  lstep: (v, b) => { const g = S.lg, k = g.pasos[g.s]; if (b.getAttribute("aria-disabled") === "true") return toast(k === "cupido" ? "Marca a dos personas" : k === "bruja" ? "Marca a quién elimina o quita la poción roja" : "Marca a alguien para continuar"); lkeep(); g.mk = false; g.pz = false; if (k === "cupido") g.lov = [...g.no.c]; if (++g.s < g.pasos.length) return go("lnight"); g.dis = false; LOBO.amanecer(g); go("lfall"); SND.alba(); },
  lmarca: v => { lkeep(); S.lg.sel = +v; keep(); }, lsigue: () => { lkeep(); lgo(LOBO.sigue(S.lg)); },
  lshoot: () => { const g = S.lg; if (g.sel == null) return toast("Marca a alguien"); lkeep(); g.dis = true; LOBO.disparar(g, g.sel || null); SND.drama(); buzz([200, 80, 200]); go("lfall"); },
  lcrown: () => { const g = S.lg; if (g.sel == null) return toast("Marca a alguien"); lkeep(); g.may = g.sel; g.hereda = false; SND.ok(); lgo(LOBO.sigue(g)); },
  lhold: () => { S.lg.on = !S.lg.on; save(); draw(); }, lvote: () => { lkeep(); clearInterval(lck); S.lg.sel = null; go("lvote"); },
  lout: () => { const g = S.lg; if (g.sel == null) return toast("Marca a alguien o elige que nadie salga"); lkeep(); g.dis = false; LOBO.votar(g, g.sel || null); SND.drama(); buzz([200, 80, 200]); go("lfall"); },
  lundo: () => { const g = S.lg; if (!g.h || !g.h.length) return toast("No hay nada que deshacer"); const h = g.h, o = JSON.parse(h.pop()); clearInterval(lck); S.lg = { ...o.g, h, on: false }; S.scr = o.scr; keep(); toast("Paso deshecho"); },
  lroles: () => { const g = S.lg; if (S.scr === "ltalk") { g.on = false; save(); } open("lroles", "Solo para quien administra", `<p>Que nadie más mire.</p><button class="btn sun" data-a="lroles2">Ver los personajes</button><div style="margin-top:16px"><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Volver</button></div>`); },
  lroles2: () => { const g = S.lg; open("lroles", "Personajes", `<div class="rows lt gy">${g.ids.map(i => `<div class="${g.out.includes(i) ? "lose" : ""}">${lim(g.rol[i])}<div class="nm"><b>${LN(i)}</b><span>${LR[g.rol[i]][0]}${g.lov.includes(i) ? ", con enamorado" : ""}${g.may === i ? ", alcalde" : ""}${g.out.includes(i) ? ", fuera" : ""}</span></div></div>`).join("")}</div><button class="btn ink" style="margin-top:16px" data-a="close">Ocultar</button>`); },
  llog: () => open("llog", "Qué pasó", `<ul class="llg">${lhist(S.lg)}</ul><button class="btn ink" data-a="close">Cerrar</button>`),
  lquit: () => { if (S.scr === "ltalk") S.lg.on = false; open("lquit", "¿Terminar la partida?", `<p>Se perderá esta partida.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="lbye">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`); },
  lbye: () => { shutSheet(); clearInterval(lck); stayOn(false); A.lsetup(); }
});
// ---------- Cómo llega cada pantalla
// El celular pasa de mano en mano: la carta de cada uno llega deslizándose
const llega = () => { AN.mueve("#hold", [{ translate: "104vw 0", rotate: "8deg" }, { translate: "-8px 0", rotate: "-1.2deg", offset: .72 }, { translate: "0 0", rotate: "0deg" }], { d: 380, e: AN.SALE, libre: 1 }); if (AN.si()) SND.en(60, "desliza", .7); };
LL.ipass = LL.lpass = LL["r:impostor:palabra"] = llega;
LL.kpass = () => { llega(); [-60, 60].forEach((x, k) => { AN.mueve(`#hold .dorso:nth-child(${k + 1})`, [{ translate: `${x}px -70vh`, rotate: "-160deg" }, { translate: "0 0", rotate: "0deg" }], { d: 340, at: 220 + k * 120, e: AN.SALE, libre: 1 }); if (AN.si()) SND.en(470 + k * 120, "carta", .6); }); };
// ¿Quién es más probable?: el dedo se menea al salir la frase y, con el resultado, todos señalan
LL.qask = () => AN.mueve(".qfr>.dedo", [{ rotate: "-28deg", scale: .6 }, { rotate: "16deg", scale: 1.08, offset: .45 }, { rotate: "-7deg", scale: 1, offset: .75 }, { rotate: "0deg" }], { d: 520, libre: 1 });
LL.qhit = () => AN.apunta(AN.rect(".qcul"), [SUN, RED, BLUE, "#FF9A3D", GREEN, "#7A4BD8"].map(c => DEDO(c)));
LL["r:probable:res"] = () => { const h = RS.d.hits.at(-1); if (h && h.ids.length) LL.qhit(); };
LL["r:impostor:sale"] = LL["r:impostor:adivina"] = () => { const u = RS.d.ult || {}; if (!u.id) return; u.era ? AN.chispas(AN.rect(".turn svg"), [SUN, MINT, "#fff"], { n: 18, at: 120 }) : AN.tiembla(".turn", 100, 9, 480); };
// Lobo: de noche no hay sonidos ni cambios que delaten nada; solo se mueve la pantalla de quien administra
LL.lnight = () => { const g = S.lg; if (g.pasos[g.s] === "dormir") { AN.estrellas(16); AN.mueve(".lmoon", [{ translate: "0 46vh", scale: .7 }, { translate: "0 -8px", scale: 1, offset: .8 }, { translate: "0 0", scale: 1 }], { d: 820, e: AN.SALE, libre: 1 }); return AN.mueve(".lmoon .lim", [{ translate: "0 34%", opacity: 0 }, { translate: "0 14%", opacity: 1, offset: .4 }, { translate: "0 -5%", offset: .75 }, { translate: "0 0" }], { d: 420, at: 560, libre: 1 }); } AN.mueve(".lwho .lim", [{ translate: "-110px 0", rotate: "-14deg" }, { translate: "5px 0", rotate: "4deg", offset: .7 }, { translate: "0 0", rotate: "0deg" }], { d: 400, e: AN.SALE, libre: 1 }); };
LL.lfall = () => { const n = S.lg.fall.length; if (!n) { AN.brinca(".lno svg", 300, 30, 460); if (AN.si()) SND.en(420, "aplauso", 1); return; } for (let i = 0; i < n; i++) { const at = 260 + i * 240; AN.mueve(`.lfs>div:nth-child(${i + 1})>:first-child`, [{ translate: "0 -75vh", rotate: "-24deg", easing: "cubic-bezier(.5,0,.9,.6)" }, { translate: "0 0", rotate: "7deg", offset: .5 }, { translate: "0 -18px", rotate: "-4deg", offset: .7 }, { translate: "0 0", rotate: "0deg" }], { d: 560, at, libre: 1 }); if (AN.si()) SND.en(at + 270, "tumba"); } };
LL.lend = () => AN.chispas(AN.rect(".lwin"), S.lg.win === "lobos" ? ["#FFC531", "#fff", "#8FE3C4"] : [RED, BLUE, "#fff", GREEN], { n: 20, r: 120, at: 200 });
if (S.scr === "ltalk" && S.lg) S.lg.on = false;
if ((!S.lg && ["lpass", "ladmin", "lnight", "lfall", "lhunt", "lmayor", "lheir", "ltalk", "lvote", "lend"].includes(S.scr)) || (S.scr === "lsetup" && here().length < 6)) S.scr = "home";
if (S.scr[0] === "l") (pre.lobo = new Image()).src = "hojas/lobo.webp";

/* ================= BINGO ================= */
const TEAL = "#0B7F92", NPR = { linea: ["Línea", "una fila, columna o diagonal"], esquinas: ["Cuatro esquinas", "las cuatro esquinas"], lleno: ["Cartón lleno", "todo el cartón"] };
HAT.bingo = `<rect x="22" y="-14" width="76" height="50" rx="9" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${29 + i % 3 * 22}" y="${-8 + (i / 3 | 0) * 20}" width="18" height="17" rx="4" fill="${["#D93A30", "#8FE3C4", "#2F5BEA", "#8FE3C4", "#FFC531", "#7A4BD8"][i]}"/>`).join("")}`;
const NW = Object.fromEntries(CATS.flatMap(c => c.words.map(x => { const w = x.split("|")[0]; return [slug(w), w]; })));
const NH = Object.entries(HOJAS).filter(([h]) => CATS.some(c => h.startsWith(c.id + "-"))).map(([h, l]) => ({ g: h.replace(/-\d+$/, ""), h, w: l.replace(/\*/g, "").split(" ") }));
const nload = c => { for (const w of BINGO.mazo(c, NH)) { const h = FOTOS[w].h; if (!pre[h]) (pre[h] = new Image()).src = `hojas/${h}.webp`; } };
const nprz = () => ["linea", "esquinas", "lleno"].filter(k => S.set.nprz.includes(k)), nout = g => g.ord.slice(0, g.i);
const ncells = (c, num) => BINGO.carton(c, num, NH);
const nfoto = k => foto(NW[k]).replace("gnd", "");
// Voz del propio celular, solo si habla español
const nvoice = () => { try { return speechSynthesis.getVoices().find(v => /^es[-_](PE|MX|US|419|CO|AR)/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^es/i.test(v.lang)); } catch { return null; } };
try { speechSynthesis.getVoices(); } catch {}
const nsay = t => { if (!S.set.nvoz || !S.set.sound) return; try { const v = nvoice(); if (!v) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .92; speechSynthesis.speak(u); } catch {} };
let nt0;
const nstop = () => clearInterval(nt0);
function nclock() { // canto automático
  nstop(); const g = S.bn, sp = S.set.nauto; if (!g || !g.on || !sp || g.i >= g.ord.length) return; let left = g.left || sp * 1000, t = performance.now();
  nt0 = setInterval(() => {
    if (S.scr !== "ncall" || S.bn !== g || !g.on) return nstop();
    const n = performance.now(); left -= n - t; t = n; g.left = left; const b = $("#nb"); if (b) b.style.transform = `scaleX(${Math.max(0, left / (sp * 1000))})`; if (left <= 0) { nstop(); g.left = 0; A.nnext(); }
  }, 60);
}
document.addEventListener("visibilitychange", () => { if (document.hidden && S.scr === "ncall" && S.bn && S.bn.on) { S.bn.on = false; save(); draw(); } });
const nnew = code => { const g = { code, ord: BINGO.mezcla(BINGO.mazo(code, NH), Math.random), i: 0, prz: nprz(), p: 0, wins: [], on: true, left: 0 }; S.bn = g; nload(code); };
const ngrid = (cells, n, cls, f) => `<div class="ncart ${cls}" style="--n:${n}">${cells.map(f).join("")}</div>`;
const nnum = k => String(k).padStart(4, "0");
const nhave = c => { const n = BINGO.lado(S.bc.code); return ["lleno", "esquinas", "linea"].filter(k => BINGO.gana(c.m, n, k)); };

Object.assign(SCR, {
  nset() {
    const s = S.set, sala = s.nrol === "sala", cant = s.nrol === "cantar", pz = nprz(), cr = s.rtipo !== "unir"; theme(FON);
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Bingo</h1></div>${helpBtn("nhow")}
      <section class="sec" style="margin-top:18px"><div class="seg"><button data-a="nrol" data-v="sala" aria-pressed="${sala}">Con internet</button><button data-a="nrol" data-v="${s.nrol === "carton" ? "carton" : "cantar"}" aria-pressed="${!sala}">Sin internet</button></div><p style="margin-top:9px">${sala ? "Todos en una sala: los dibujos salen en cada celular y el ganador se revisa solo." : "Un celular canta y los demás marcan. Los une un código."}</p></section>
      ${sala ? `<section class="sec" style="margin-top:14px"><div class="nrol"><button data-a="rtipo" data-v="crear" aria-pressed="${cr}">${T(BLUE, "yay", { arms: "wave" })}<b>Crear sala</b><span>Recibes un código para invitar</span></button><button data-a="rtipo" data-v="unir" aria-pressed="${!cr}">${T(RED, "side", { hat: "bingo" })}<b>Unirme</b><span>Escribes el código de la sala</span></button></div></section>${rforma()}
        ${cr ? `<section class="sec opts">${rcfg(s.rcfg, "rcs0")}</section><div class="foot"><button class="btn" data-a="rcrear">Crear sala</button></div>` : `<section class="sec ncode"><h2>Código de la sala</h2><form data-f="rcod"><input id="rcod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" aria-label="Código de la sala" value="${RS.pre || ""}"><button class="btn" style="margin-top:14px">Entrar</button></form><button type="button" class="btn white" style="margin-top:14px" data-a="rqr">${I(QRI, 26)}Escanear QR</button></section>`}
        <button class="btn white sm" style="margin:16px 0 20px" data-a="rvolver">${S.rm ? `Volver a la sala ${S.rm.sala}` : "Volver a mi última sala"}</button>` : `<section class="sec" style="margin-top:14px"><h2>¿Qué hará este celular?</h2><div class="nrol"><button data-a="nrol" data-v="cantar" aria-pressed="${cant}">${T(SUN, "yay", { arms: "wave" })}<b>Cantar</b><span>Muestra y dice los dibujos</span></button><button data-a="nrol" data-v="carton" aria-pressed="${!cant}">${T(RED, "side", { hat: "bingo" })}<b>Jugar</b><span>Tiene un cartón para marcar</span></button></div></section>`}
      ${sala ? "" : cant ? `<section class="sec opts"><div><span class="lb">Cartones</span>${seg("nsize", [[3, "3 × 3, rápido"], [4, "4 × 4, clásico"]])}</div>
        <div><span class="lb">Se gana con</span><div class="npz">${Object.entries(NPR).map(([k, [a, b]]) => `<button data-a="nprz" data-v="${k}" aria-pressed="${pz.includes(k)}"><span><b>${a}</b><em>${b[0].toUpperCase() + b.slice(1)}</em></span><i class="ck">${I(IC.ok, 20)}</i></button>`).join("")}</div><p style="margin-top:8px">Si eliges varios, se juegan en ese orden, sin parar la partida.</p></div>
        <div><span class="lb">Pasar al siguiente dibujo</span>${seg("nauto", [[0, "A mano"], [5, "5 s"], [8, "8 s"], [12, "12 s"]])}</div>
        <div><span class="lb">Decir el nombre en voz alta</span>${seg("nvoz", [[true, "Lo dice el celular"], [false, "Lo leo yo"]])}</div></section>
      <div class="foot"><button class="btn" data-a="nlob">Crear partida</button></div>`
      : `<section class="sec ncode"><h2>Código de la partida</h2><p>Pídeselo a quien canta. Son 5 números.</p><form data-f="ncode"><input id="ncode" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" placeholder="00000" aria-label="Código de la partida"><button class="btn" style="margin-top:14px">Recibir mi cartón</button></form>
        ${S.bc ? `<button class="btn white" style="margin-top:14px" data-a="ncont">Volver a mi cartón</button>` : ""}</section>`}</div>`;
  },
  nlob() {
    const g = S.bn; theme(TEAL); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${TEAL};--fg:#fff"><div class="top"><button class="ico dk" data-a="nquit" aria-label="Salir">${I(IC.x)}</button></div><div class="turn"><p class="te">Código de la partida</p><h1 class="ncd">${g.code}</h1><ol class="nst"><li>Cada uno abre Te Toca en su celular.</li><li>Entra a <b>Bingo</b> y toca <b>Jugar</b>.</li><li>Escribe este código y recibe su cartón.</li></ol></div><button class="btn sun" data-a="ngo">Ya todos tienen cartón</button></div>`;
  },
  ncall() {
    const g = S.bn, k = g.ord[g.i - 1], fin = g.i >= g.ord.length, au = S.set.nauto, l = nout(g).slice(0, -1).reverse().slice(0, 4); theme(TEAL); stayOn(true);
    app.innerHTML = `<div class="full ncl" style="--bg:${TEAL};--fg:#fff"><div class="top"><button class="ico dk" data-a="nquit" aria-label="Salir">${I(IC.x)}</button><div class="vh"><b>${NPR[g.prz[g.p]][0]}</b><span>${g.i} de ${g.ord.length} dibujos, código ${g.code}</span></div>${au ? `<button class="ico dk" data-a="nhold" aria-label="${g.on ? "Pausar" : "Seguir"}">${I(g.on ? IC.pause : "M8 5l11 7-11 7z")}</button>` : ""}</div>
      ${au ? `<div class="vbar"><i id="nb" style="transform:scaleX(${g.left ? g.left / (au * 1000) : 1})"></i></div>` : ""}
      <div class="nbig"><div class="tile pop">${nfoto(k)}</div><h1>${esc(NW[k])}</h1></div>
      <div class="nlast">${[0, 1, 2, 3].map(i => `<div>${l[i] ? nfoto(l[i]) : ""}</div>`).join("")}<button data-a="nseen">Ver todos</button></div>
      <div class="nbt"><button class="btn sun" data-a="nchk">¡Bingo!</button><button class="btn white" data-a="nnext" ${fin ? 'aria-disabled="true"' : ""}>${fin ? "No quedan" : "Siguiente"}</button></div></div>`;
    nclock();
  },
  nchk() {
    const g = S.bn, v = g.chk; theme(FON);
    if (!v) { app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="nback" aria-label="Volver a cantar">${I(IC.back)}</button><h1>¿Quién cantó bingo?</h1></div><section class="sec ncode"><p>Escribe el <b>número de su cartón</b>. Lo ve en grande al tocar ¡Bingo! en su celular.</p><form data-f="nnum"><input id="nnum" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="0000" aria-label="Número del cartón"><button class="btn" style="margin-top:14px">Revisar cartón</button></form></section><div class="foot"><button class="btn white" data-a="nback">Fue falsa alarma, seguir</button></div></div>`; return; }
    const n = BINGO.lado(g.code), c = ncells(g.code, v), o = nout(g), m = c.map((x, i) => o.includes(x) ? i : -1).filter(i => i >= 0), w = BINGO.gana(m, n, g.prz[g.p]), last = g.p + 1 >= g.prz.length, bg = w ? SUN : "#FF9A3D"; theme(bg);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${INK}"><div class="top"><button class="ico dk" data-a="nback2" aria-label="Revisar otro número">${I(IC.back)}</button><b style="flex:1;font-size:19px">Cartón ${nnum(v)}</b></div><div class="turn" style="flex:none;padding:6px 0 12px"><h1 class="big" style="font-size:clamp(34px,10vw,50px)">${w ? "¡Bingo válido!" : "Todavía no"}</h1><p>${w ? `Tiene ${NPR[g.prz[g.p]][1]}.` : `Para ganar necesita ${NPR[g.prz[g.p]][1]}. Se ven a color los que ya salieron.`}</p></div>
      ${ngrid(c, n, "rev", (x, i) => `<div class="${m.includes(i) ? w && w.includes(i) ? "win" : "on" : ""}">${nfoto(x)}</div>`)}
      ${w ? `<p class="lb" style="margin:14px 0 8px;font-weight:700">¿Quién ganó? <span style="font-weight:500">(opcional)</span></p><div class="chips lch">${S.players.map(p => `<button class="chip" data-a="nwho" data-v="${p.id}" aria-pressed="${g.who === p.id}">${av(p)}<span>${esc(p.name)}</span></button>`).join("") || "<p>No hay nombres en la lista del inicio.</p>"}</div>` : ""}
      <div class="nend">${w ? `<button class="btn" data-a="nok">${last ? "Terminar partida" : `Seguir por ${NPR[g.prz[g.p + 1]][0].toLowerCase()}`}</button><button class="btn white sm" data-a="ntie">Alguien más cantó a la vez</button>` : `<button class="btn ink" data-a="nback">Seguir cantando</button><button class="btn white sm" data-a="nback2">Escribí mal el número</button>`}</div></div>`;
  },
  nend() {
    const g = S.bn; theme(SUN); stayOn(false);
    app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}"><div class="turn" style="flex:1"><div class="pop">${T(RED, "yay", { arms: "up", hat: "bingo" })}</div><h1 class="big" style="font-size:clamp(38px,11vw,56px)">${g.wins.length ? "¡Bingo!" : "Fin del Bingo"}</h1><p class="te" style="font-size:20px">${g.wins.length ? `Salieron ${g.i} de ${g.ord.length} dibujos` : "Salieron todos los dibujos y nadie cantó."}</p></div>
      <div class="rows lt">${g.wins.map(w => `<div>${w.id ? av(P(w.id)) : T(BLUE, "yay", { cls: "av" })}<div class="nm"><b>${w.id ? esc(P(w.id).name) : `Cartón ${nnum(w.num)}`}</b><span>${NPR[g.prz[w.p]][0]}${w.id ? `, cartón ${nnum(w.num)}` : ""}, con ${w.i} dibujos</span></div></div>`).join("")}</div>
      <p style="text-align:center;margin:14px 0 0">Para otra ronda con el código ${g.code}, cada uno toca <b>Cambiar cartón</b>.</p>${endBtns("nagain", "Otra ronda, mismo código", "nset")}</div>`;
  },
  ncard() {
    const b = S.bc, n = BINGO.lado(b.code), c = b.cards[b.k], cs = ncells(b.code, c.num), h = nhave(c), w = h.length ? BINGO.gana(c.m, n, h[0]) : []; theme(FON); stayOn(true);
    app.innerHTML = `<div class="scr nmy"><div class="top"><button class="ico" data-a="nleave" aria-label="Salir">${I(IC.x)}</button><div class="vh"><b>Cartón ${nnum(c.num)}</b><span>Código ${b.code}</span></div><button class="ico" data-a="nmenu" aria-label="Opciones del cartón">${I("M5 12h.01M12 12h.01M19 12h.01", 28)}</button></div>
      ${b.cards.length > 1 ? `<div class="seg" style="margin-top:12px">${b.cards.map((x, i) => `<button data-a="ntab" data-v="${i}" aria-pressed="${i === b.k}">${nnum(x.num)}${nhave(x).length ? " ★" : ""}</button>`).join("")}</div>` : ""}
      ${ngrid(cs, n, "my", (x, i) => `<button data-a="nmark" data-v="${i}" aria-pressed="${c.m.includes(i)}" class="${w.includes(i) ? "win" : ""}"><i class="ph">${nfoto(x)}</i><b>${esc(NW[x])}</b>${c.m.includes(i) ? `<u>${T(AV[(b.k * 3) % AV.length], w.includes(i) ? "yay" : "wink")}</u>` : ""}</button>`)}
      <p class="nmsg ${h.length ? "yes" : ""}">${h.length ? `¡Tienes ${NPR[h[0]][0].toLowerCase()}! Si vale, grita ¡bingo!` : "Toca cada dibujo cuando lo canten."}</p>
      <div class="foot"><button class="btn" data-a="nshout">¡Bingo!</button></div></div>`;
  }
});
SH.nhow = () => open("nhow", "Cómo se juega", `<div class="how vhw">
    <section>${T(BLUE, "yay", { arms: "up" })}<div><h3>Con internet</h3><p>Alguien crea una <b>sala</b> y los demás entran con su código de 4 letras. Los dibujos salen en todos los celulares y la app revisa al ganador. Si alguien se va, los demás votan si siguen: el empate termina la partida, y también si queda una sola persona.</p></div></section>
    <section><h3>Sin internet</h3><p>Un celular <b>canta</b> y otro por persona <b>juega</b>. No se conectan: los une un código de 5 números.</p></section>
    <section>${T(SUN, "yay", { arms: "wave" })}<div><h3>Cantar</h3><p>Crea la partida, comparte el código y va mostrando los dibujos, a mano o en automático.</p></div></section>
    <section>${T(RED, "side", { hat: "bingo" })}<div><h3>Jugar</h3><p>Escribe el código y recibe un <b>cartón al azar</b>. Toca cada dibujo cuando lo canten. Se pueden tener hasta 4 cartones por celular.</p></div></section>
    <section><h3>Cómo se gana</h3><p><b>Línea:</b> una fila, columna o diagonal. <b>Cuatro esquinas:</b> las de las puntas. <b>Cartón lleno:</b> todo. Si eligen varios, se juegan en ese orden.</p></section>
    <section>${T(GREEN, "up", { arms: "up" })}<div><h3>¡Bingo!</h3><p>En una sala, basta con tocar <b>¡Bingo!</b>. Sin internet, tócalo y di el número de tu cartón: quien canta lo escribe y la app lo revisa.</p></div></section></div><button class="btn ink" data-a="close">Entendido</button>`);
const nbola = (s, h) => { SND.bolillero(); AN.mueve(s, [{ translate: `0 -${h}`, rotate: "-160deg", easing: "cubic-bezier(.5,0,.9,.6)" }, { translate: "0 0", rotate: "0deg", offset: .5, easing: "cubic-bezier(.2,.6,.5,1)" }, { translate: "0 -7%", rotate: "7deg", offset: .68, easing: "cubic-bezier(.5,0,.9,.6)" }, { translate: "0 0", rotate: "0deg", offset: .84 }, { translate: "0 -2%", offset: .92 }, { translate: "0 0", rotate: "0deg" }], { d: 560, e: "linear", libre: 1 }); }; // el dibujo cae como una bolilla
  const nsella = i => { SND.sello(); AN.mueve(`.ncart.my button:nth-child(${i + 1}) u`, [{ scale: 2.4, rotate: "-35deg", opacity: 0 }, { scale: .9, rotate: "4deg", opacity: 1, offset: .6 }, { scale: 1, rotate: "0deg" }], { d: 230, libre: 1 }); AN.mueve(`.ncart.my button:nth-child(${i + 1})`, [{ scale: 1 }, { scale: .93 }, { scale: 1 }], { d: 200, at: 90, libre: 1 }); }, nfila = l => l.forEach((i, k) => AN.brinca(`.ncart.my button:nth-child(${i + 1})`, 200 + k * 80, 14, 420)); // marcar es dar un sello; la línea completa salta en ola
const nadd = b => { let k; do k = 1000 + Math.floor(Math.random() * 9000); while (b.cards.some(c => c.num === k)); b.cards.push({ num: k, m: [] }); };
Object.assign(A, {
  bingo: () => { rwake(); if (S.set.nrol === "sala" && (!rurl() || navigator.onLine === false)) S.set.nrol = "cantar"; go("nset"); }, nset: () => { S.bn = null; go("nset"); }, nhow: () => SH.nhow(), nrol: v => { S.set.nrol = v; keep(); },
  nprz: k => { const s = nprz(); if (s.length === 1 && s[0] === k) return toast("Deja al menos una forma de ganar"); S.set.nprz = s.includes(k) ? s.filter(x => x !== k) : [...s, k]; keep(); },
  nlob: () => { wake(); bigScreen(); nnew(BINGO.codigo(S.set.nsize, NH, Math.random)); go("nlob"); },
  ngo: () => { wake(); if (S.set.nvoz && S.set.sound && !nvoice()) toast("Este celular no tiene voz en español. Lee tú los nombres."); S.bn.on = true; A.nnext(); },
  nnext: () => { const g = S.bn; if (g.i >= g.ord.length) return toast("Ya salieron todos los dibujos"); g.i++; g.left = 0; const v = S.set.nvoz && S.set.sound && nvoice(); go("ncall"); nbola(".nbig .tile", "60vh"); AN.mueve(".nlast>div:first-child", [{ translate: "0 -90px", scale: 1.6, opacity: 0 }, { translate: "0 0", scale: 1, opacity: 1 }], { d: 320, libre: 1 }); [2, 3, 4].forEach(i => AN.mueve(`.nlast>div:nth-child(${i})`, [{ translate: "-112% 0" }, { translate: "0 0" }], { d: 300, libre: 1 })); nsay(NW[g.ord[g.i - 1]]); },
  nhold: () => { S.bn.on = !S.bn.on; save(); draw(); }, nseen: () => { const g = S.bn; g.on = false; save(); draw(); open("nseen", `Ya salieron ${g.i}`, `<div class="nall">${nout(g).slice().reverse().map(k => `<div>${nfoto(k)}<b>${esc(NW[k])}</b></div>`).join("")}</div><button class="btn ink" data-a="close">Cerrar</button>`); },
  nchk: () => { const g = S.bn; nstop(); try { speechSynthesis.cancel(); } catch {} g.on = false; g.chk = null; g.who = null; go("nchk"); const e = $("#nnum"); if (e) e.focus(); },
  nback: () => { const g = S.bn; g.chk = null; g.on = true; go("ncall"); }, nback2: () => { S.bn.chk = null; S.bn.who = null; go("nchk"); $("#nnum").focus(); },
  nwho: v => { const g = S.bn; g.who = g.who === +v ? null : +v; keep(); },
  nrec: () => { const g = S.bn; if (!g.wins.some(w => w.num === g.chk && w.p === g.p)) g.wins.push({ num: g.chk, id: g.who || null, p: g.p, i: g.i }); g.chk = null; g.who = null; },
  ntie: () => { A.nrec(); go("nchk"); $("#nnum").focus(); toast("Guardado. Escribe el otro número"); },
  nok: () => { const g = S.bn; A.nrec(); if (++g.p >= g.prz.length) { g.p = g.prz.length - 1; go("nend"); return gana(); } g.on = true; go("ncall"); toast(`Ahora se juega por ${NPR[g.prz[g.p]][0].toLowerCase()}`); },
  nagain: () => { nnew(S.bn.code); go("nlob"); },
  nquit: () => { if (S.scr === "ncall") { S.bn.on = false; save(); draw(); } const any = S.bn.i > 0; open("nquit", "¿Terminar la partida?", `<p>${any ? "Verán los ganadores hasta ahora." : "Se perderá este código."}</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="nbye">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`); },
  nbye: () => { shutSheet(); nstop(); stayOn(false); try { speechSynthesis.cancel(); } catch {} if (!S.bn.i) return A.nset(); go("nend"); if (S.bn.wins.length) gana(); },
  ncont: () => { nload(S.bc.code); go("ncard"); }, ntab: v => { S.bc.k = +v; keep(); },
  nmark: v => { const b = S.bc, c = b.cards[b.k], i = +v, a = nhave(c).length; c.m = c.m.includes(i) ? c.m.filter(x => x !== i) : [...c.m, i]; buzz(15); const z = nhave(c).length; keep(); if (c.m.includes(i)) nsella(i); if (z > a) { gana(.6); nfila(BINGO.gana(c.m, BINGO.lado(b.code), nhave(c)[0]) || []); } },
  nshout: () => { const c = S.bc.cards[S.bc.k]; if (!nhave(c).length) return toast("Aún no completas una línea"); gana(); open("nshout", "¡Bingo!", `<p style="text-align:center">Dile este número a quien canta:</p><div class="nsh">${T(RED, "yay", { arms: "up", hat: "bingo" })}<b>${nnum(c.num)}</b><p>Tienes ${nhave(c).map(k => NPR[k][0].toLowerCase()).reverse().join(", ").replace(/, ([^,]*)$/, " y $1")}.</p></div><button class="btn ink" data-a="close">Volver a mi cartón</button>`); },
  nmenu: () => { const b = S.bc; open("nmenu", "Opciones", `<div style="display:grid;gap:14px;margin-top:14px"><button class="btn sun" data-a="nmore" ${b.cards.length > 3 ? 'aria-disabled="true"' : ""}>${b.cards.length > 3 ? "Ya tienes 4 cartones" : "Sumar otro cartón"}</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="nclean">Borrar mis marcas</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="nchange">Cambiar cartón</button>${b.cards.length > 1 ? `<button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="ndrop">Quitar este cartón</button>` : ""}</div>`); },
  nmore: () => { const b = S.bc; if (b.cards.length > 3) return toast("Máximo 4 cartones por celular"); nadd(b); b.k = b.cards.length - 1; shutSheet(); keep(); }, nclean: () => { S.bc.cards[S.bc.k].m = []; shutSheet(); keep(); },
  nchange: () => { const b = S.bc, k = b.k; nadd(b); b.cards[k] = b.cards.pop(); shutSheet(); keep(); toast("Cartón nuevo"); }, ndrop: () => { const b = S.bc; b.cards.splice(b.k, 1); b.k = 0; shutSheet(); keep(); },
  nleave: () => { stayOn(false); S.set.nrol = "carton"; go("nset"); }
});
document.addEventListener("input", e => { if (e.target.id === "ncode" || e.target.id === "nnum") e.target.value = e.target.value.replace(/\D/g, ""); });
document.addEventListener("submit", e => {
  const f = e.target.dataset.f;
  if (f === "ncode") { const c = $("#ncode").value; if (c.length < 5) return toast("El código tiene 5 números"); if (!BINGO.vale(c, NH)) return toast("Ese código no existe. Revisa los números"); wake(); bigScreen(); if (!S.bc || S.bc.code !== c) { S.bc = { code: c, cards: [], k: 0 }; nadd(S.bc); } nload(c); go("ncard"); }
  if (f === "nnum") { const v = $("#nnum").value; if (v.length < 4 || +v < 1000) return toast("El número del cartón tiene 4 cifras"); const g = S.bn; g.chk = +v; go("nchk"); if (BINGO.gana(ncells(g.code, +v).map((x, i) => nout(g).includes(x) ? i : -1).filter(i => i >= 0), BINGO.lado(g.code), g.prz[g.p])) gana(.6); else SND.bad(); }
});
if (S.scr === "ncall" && S.bn) S.bn.on = false;
if ((!S.bn && ["nlob", "ncall", "nchk", "nend"].includes(S.scr)) || (!S.bc && S.scr === "ncard")) S.scr = "home";
if (S.bn && ["nlob", "ncall", "nchk"].includes(S.scr)) nload(S.bn.code); if (S.scr === "ncard") nload(S.bc.code);

/* ================= SALAS: varios celulares a la vez ================= */
const RS = { ws: null, d: null, st: "off", t0: 0, n: 0, tm: null, pg: null, ult: 0, req: null, fin: 0 };
const SINSALA = "Las salas funcionan en la página web de Te Toca, no en este link";
const rurl = () => (window.TT_SALAS || "").replace(/\/$/, "");
const rwake = () => { if (rurl()) fetch(rurl() + "/salud", { cache: "no-store" }).catch(() => {}); }; // despierta al servidor antes de que haga falta
const rme = () => S.set.rme || (S.set.rme = { n: "", c: 0 });
const renv = o => { if (RS.ws && RS.ws.readyState === 1) { RS.ws.send(JSON.stringify(o)); return true; } return false; };
const ract = (a, x) => { if (!renv({ t: "a", a, x })) toast("Reconectando. Prueba en un momento"); };
const RE = { nosala: "No encontramos esa sala. Revisa el código o pide que la abran de nuevo", llena: "La sala está llena: máximo 30", lleno: "Hay demasiadas salas abiertas. Prueba en unos minutos", fuera: "Ya no estás en esa sala", todavia: "Aún no completas el premio que se juega", ya: "Ya ganaste este premio", jefe: "Eso solo lo hace quien administra", sincartones: "Al menos una persona necesita un cartón", version: "Cierra la app y ábrela de nuevo para actualizarla", pocos: "Todavía faltan jugadores", muchos: "Una baraja alcanza para 22 personas", muchosb: "La Burra se juega hasta con 12 personas", noentra: "Esa no entra en la escalera", tienes: "Tienes una carta que entra", mazo: "No se pudo preparar la partida. Prueba de nuevo", tarde: "Ya se cerró", sinvotos: "Todavía no vota nadie", sinfrases: "No quedan más frases", miras: "Esta ronda solo miras", pausa: "La partida está en pausa", consulta: "Primero decidan si siguen jugando", noturno: "Todavía no es tu turno", monto: "Revisa el monto", pocosdinero: "Se necesitan 3 con dinero", entrerondas: "Espera a que termine la ronda" };
function rstop() { clearTimeout(RS.qt); RQ0.length = 0; clearTimeout(RS.tm); clearInterval(RS.pg); const w = RS.ws; RS.ws = null; if (w) { w.onclose = w.onmessage = null; try { w.close(); } catch {} } }
function rcon(req) { // req: crear o entrar. Sin req, vuelve a la sala guardada
  if (req) { TJ.olvida(); RS.req = req; RS.d = null; RS.t0 = Date.now(); RS.n = 0; } else if (!RS.t0 || RS.st === "on") RS.t0 = Date.now();
  rstop(); RS.st = "con"; let ws; try { ws = new WebSocket(rurl().replace(/^http/, "ws") + "/ws"); } catch { return rback(); } RS.ws = ws;
  const lim = setTimeout(() => { if (ws.readyState !== 1) try { ws.close(); } catch {} }, 20000);
  ws.onopen = () => { clearTimeout(lim); RS.ult = Date.now(); const m = S.rm; ws.send(JSON.stringify({ ver: 16, ...(RS.req || { t: "entrar", sala: m.sala, id: m.id, tok: m.tok, k: m.k, ...m.j === "tele" && TJ.tel.saluda(m.sala) }) })); };
  ws.onmessage = e => { RS.ult = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; } rmsg(m); };
  ws.onclose = () => { clearTimeout(lim); if (RS.ws === ws) { RS.ws = null; rback(); } };
  RS.pg = setInterval(() => { if (Date.now() - RS.ult > 22000 && ws.readyState === 1) { ws.onclose = null; RS.ws = null; try { ws.close(); } catch {} return rback(); } renv({ t: "p" }); }, 9000);
}
function rback() { // reintenta sola: rápido al inicio y luego cada 4 s
  if (RS.st === "on") RS.t0 = Date.now();
  clearInterval(RS.pg); if (!S.rm && !RS.req) return; RS.st = "con"; RS.n++; clearTimeout(RS.tm); RS.tm = setTimeout(() => rcon(), Math.min(4000, 350 * RS.n)); rdraw();
}
const rfuera = msg => { rstop(); RS.st = "off"; RS.d = RS.req = null; S.rm = null; S.set.nrol = "sala"; shutSheet(); stayOn(false); go(PANT[RS.j] || "runir"); if (msg) toast(msg); };
// Con el dedo en la pantalla no se redibuja: si no, el toque se perdería
const YEMA = { on: 0 }; addEventListener("pointerdown", () => { clearTimeout(YEMA.t); YEMA.on = 1; }, true); ["pointerup", "pointercancel"].forEach(e => addEventListener(e, () => { clearTimeout(YEMA.t); YEMA.t = setTimeout(() => { YEMA.on = 0; if (RS.sucio && !RS.hold) rdraw(); }, 60); }, true));
const rsets = () => { const q = $(".sh"), y = q ? q.scrollTop : 0; SH.rset(); if ($(".sh")) $(".sh").scrollTop = y; };
const rdraw = () => { // redibuja sin perder lo que alguien está escribiendo ni la palabra que está mirando
  if (S.scr !== "rroom") return; if (RS.hold || YEMA.on) { RS.sucio = 1; return; } RS.sucio = 0; const y = scrollY, e = document.activeElement, t = e && e.id === "rgu" ? [e.value, e.selectionStart] : null; draw(); scrollTo(0, y);
  if (t && $("#rgu")) { const n = $("#rgu"); n.value = t[0]; n.focus({ preventScroll: true }); n.setSelectionRange(t[1], t[1]); } if (sheet.dataset.k === "rjug") SH.rjug(); if (sheet.dataset.k === "rset" && !/INPUT/.test((document.activeElement || {}).tagName)) rsets();
};
function rmsg(m) {
  if (m.t === "yo") { const o = S.rm; S.rm = { sala: m.sala, id: m.id, tok: m.tok, j: o && o.sala === m.sala ? o.j : null, k: o && o.sala === m.sala ? o.k : null, ck: o && o.sala === m.sala && o.id === m.id ? o.ck : null, nb: o && o.sala === m.sala && o.id === m.id ? o.nb : null, sn: o && o.sala === m.sala && o.id === m.id ? o.sn : null, m: o && o.sala === m.sala && o.id === m.id ? o.m : {} }; RS.req = null; RS.st = "on"; RS.n = 0; RS.vol = 1; save(); return; }
  if (m.t === "v") return rcola(m); if (m.t === "tr" || m.t === "tr0") return TJ.traza(m); if (m.t[0] === "h") return TJ.tel.llega(m);
  if (m.t === "no") return m.e === "ya" || RE[m.e] ? toast(RE[m.e]) : 0;
  if (m.t === "otro") return rfuera("Abriste esta sala en otra pantalla");
  if (m.t === "e") { if (m.e === "nosala" && S.rm && !RS.req) return rfuera("Esa sala ya terminó"); return rfuera(RE[m.e] || "No se pudo entrar"); }
}
// Si una ficha todavía va por el aire, la jugada siguiente espera a que caiga. Así todos ven cada paso, en orden. Nunca se juntan más de tres
const RQ0 = [], CONCOLA = j => j === "burra" || j === "poker" || RJ[j].mo && j !== "pinta", rcola = m => { m.at = Date.now(); if (S.rm) S.rm.k = m.k; RQ0.push(m); rsuelta(); };
function rsuelta(ya) { clearTimeout(RS.qt); while (RQ0.length) { const m = RQ0[0], w = ya || RQ0.length > 3 || S.scr !== "rroom" || !RS.d || RS.d.sala !== m.d.sala || RS.d.juego !== m.d.juego || !CONCOLA(m.d.juego) ? 0 : Math.min(2600, AN.queda()); if (w > 25) { RS.qt = setTimeout(rsuelta, w); return; } RQ0.shift(); rview(m.d, m.k, m.at); } }
document.addEventListener("visibilitychange", () => { if (document.hidden && RQ0.length) rsuelta(1); });
function rview(d, k, at) {
  const a = RS.d && RS.d.sala === d.sala && RS.d.juego === d.juego ? RS.d : null; RS.d = d; RS.st = "on"; RS.en = at || Date.now(); RS.j = d.juego; S.rm.k = k; S.rm.j = d.juego; for (const j of d.jug) XP[j.id] = { name: j.n, c: j.c }; for (const i in d.ido) XP[i] = XP[i] || { name: d.ido[i].n, c: d.ido[i].c };
  const f = !a || a.fase !== d.fase || a.ronda !== d.ronda || a.pausa !== d.pausa || a.n !== d.n || a.i !== d.i || rck(a) !== rck(d) || !a.faltan !== !d.faltan; RS.fresco = f && !!a; if (f) RS.hold = false;
  if (d.juego === "bingo") rbview(d, a); else rcambio(d, a); if (!d.consulta) RS.sig2 = null; rgente(d, a); save(); if (!a && ["espera"].includes(d.fase)) SND.ok(); if (f && sheet.dataset.k && a && (rck(a) !== rck(d) && d.consulta || !a.faltan && d.faltan || !["rjug", "rset"].includes(sheet.dataset.k) && a.fase !== d.fase)) shutSheet();
  const ck = d.cierre ? d.cierre.k : 0, cv = S.rm.ck; S.rm.ck = ck; if (cv != null && ck > cv) { RS.verCierre = 1; SND.aviso(); buzz([200, 80, 200]); }
  if (S.scr !== "rroom") return; if (f && d.juego !== "bingo" && !((RJ[d.juego].mo || ["poker", "burra"].includes(d.juego)) && a && a.fase === d.fase)) scrollTo(0, 0); const bo = RS.pop; rdraw(); if (bo && d.juego === "bingo" && !document.hidden) nbola(".rim", "150px"); RS.pop = 0; RS.fresco = false; rtick(); if (RS.verCierre) { RS.verCierre = 0; $("#toast").classList.remove("on"); SH.rcierre(); }
}
// Quién entró, salió, se quedó sin señal o volvió
function rgente(d, a) {
  if (!a) return; const m = i => a.jug.find(j => j.id === i), n = i => d.jug.find(j => j.id === i), N = l => ly(l.map(j => j.n)), v = (l, u, p) => `${N(l)} ${l.length > 1 ? p : u}`, t = [];
  const fue = a.jug.filter(j => !n(j.id)), nue = d.jug.filter(j => !m(j.id)), sin = d.jug.filter(j => !j.on && m(j.id) && m(j.id).on), con = d.jug.filter(j => j.on && m(j.id) && !m(j.id).on && j.id !== d.yo);
  if (fue.length) t.push(v(fue, "salió de la sala", "salieron de la sala")); if (nue.length) t.push(v(nue, "se unió", "se unieron")); if (sin.length) t.push(v(sin, "se quedó sin conexión", "se quedaron sin conexión")); if (con.length) t.push(v(con, "volvió", "volvieron"));
  RS.nuevoAdm = d.adm === d.yo && a.adm !== d.yo || (d.consulta || d.cierre && a.consulta) && RS.nuevoAdm; if (d.adm === d.yo && a.adm !== d.yo) t.push("Ahora administras tú"); if (a.consulta && !d.consulta && d.fase === a.fase && !(d.cierre && (!a.cierre || d.cierre.k > a.cierre.k))) t.push("La partida continúa");
  if (d.consulta && rck(d) !== rck(a) || d.faltan && !a.faltan) { $("#toast").classList.remove("on"); SND.aviso(); buzz([120, 60, 120]); return; } if (nue.length && d.fase === "espera") SND.corcho(); if (fue.length || sin.length) buzz(40); if (t.length) toast(t.join(". "), 1);
}
function rbview(d, a) {
  const ids = d.car.map(c => c.id); for (const x of Object.keys(S.rm.m)) if (!ids.includes(x)) delete S.rm.m[x]; RS.k = Math.min(RS.k || 0, Math.max(0, d.car.length - 1));
  for (const s of [...new Set([...d.sal, ...d.car.flatMap(c => c.k)])]) { const f = FOTOS[s]; if (f && !pre[f.h]) (pre[f.h] = new Image()).src = `hojas/${f.h}.webp`; }
  if (!a) return;
  if (d.sal.length > a.sal.length) { buzz(15); if (rvoz()) nsay(NW[d.sal.at(-1)] || d.sal.at(-1)); RS.pop = 1; }
  if (d.fase === "premio" && a.fase !== "premio") gana(.6); if (d.fase === "fin" && a.fase !== "fin" && d.gan.length) gana(); if (d.ronda !== a.ronda) scrollTo(0, 0);
}
const rvoz = () => { const v = S.set.rvoz; return S.set.sound && !!nvoice() && (v == null ? RS.d && RS.d.adm === RS.d.yo : v); };
let rtk; function rtick() { clearInterval(rtk); rtk = setInterval(() => { if (S.scr !== "rroom" || !RS.d) return clearInterval(rtk); const b = $("#rb"), d = RS.d.consulta || RS.d.faltan ? { ...(RS.d.consulta || RS.d.faltan), pausa: false, fase: "", mio: 0 } : RS.d, q = Math.max(0, d.pausa ? d.resta : d.resta - (Date.now() - RS.en)); if (b) b.style.transform = `scaleX(${Math.min(1, q / (d.lim || (d.fase === "premio" ? 9000 : d.cfg.auto * 1000 || 5000)))})`;
  const s = Math.ceil(q / 1000), e = $("#rs"), c = $("#rclk"); if (e) e.textContent = e.dataset.t ? Math.min(s, e.dataset.t) : s; if (c) { c.textContent = mmss(q); c.classList.toggle("low", s <= 10); } if ((e || c) && s !== RS.seg && !d.pausa && !(d.b && d.b.fin)) { RS.seg = s; if (s > 0 && s <= (c ? 10 : 5) && !(RS.voto || d.mio != null)) { RJ[d.juego] && RJ[d.juego].tac ? RJ[d.juego].tac(s) : SND.tick(); if (e) buzz(12); } } }, 100); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.rm && S.scr === "rroom") { if (!RS.ws || RS.ws.readyState > 1) { RS.n = 0; clearTimeout(RS.tm); rcon(); } else if (Date.now() - RS.ult > 12000) { RS.n = 0; const w = RS.ws; RS.ws = null; w.onclose = null; try { w.close(); } catch {} rcon(); } stayOn(true); } });
addEventListener("online", () => { if (S.rm && S.scr === "rroom" && RS.st !== "on") { RS.n = 0; clearTimeout(RS.tm); rcon(); } });
const rfoto = s => NW[s] ? nfoto(s) : `<i class="im" style="background:#C9D0EA"></i>`, rnom = s => esc(NW[s] || s);
const rgana = d => { const s = new Set(d.sal), pr = d.cfg.prz[d.p]; for (const c of d.car) { const w = BINGO.gana((S.rm.m[c.id] || []).filter(i => s.has(c.k[i])), d.cfg.n, pr); if (w) return { c, w }; } return null; };
const rjefe = d => d.jug.find(j => j.id === d.adm) || { n: "alguien" };
const rT = (j, f = "side", o = {}) => T(AV[j.c % AV.length], f, o);

Object.assign(SCR, {
  rroom() {
    const d = RS.d; stayOn(true);
    if (!d) { // conectando
      const s = (Date.now() - RS.t0) / 1000, j = S.rm && S.rm.j || RS.j, J = RJ[j], bg = J ? J.bg : FON, [t1, t2] = ESP.frases(J && j), m = s < 4 ? ["Conectando…", t1] : s < 25 ? ["Preparando la sala…", t2] : s < 75 ? ["Ya casi está…", "La primera sala del día tarda un poquito. Las demás son al instante."] : ["Seguimos intentando", "Revisa que tengas internet."];
      theme(bg); let w = $(".rwt"); if (!w || w.dataset.j !== String(j)) { app.innerHTML = `<div class="full rwt" data-j="${j}" style="--bg:${bg};--fg:${J ? J.fg || "#fff" : INK}">${FE.lluvia()}<div class="top"><button class="ico dk" data-a="rcancel" aria-label="Cancelar">${I(IC.x)}</button></div><div class="turn">${ESP.html(J && j)}<h1 class="big" style="font-size:clamp(34px,10vw,50px)"></h1><p></p></div></div>`; w = $(".rwt"); RS.wn = -1; ESP.suena(J && j); }
      ESP.pinta(w, J && j, ++RS.wn); const h = $(".rwt h1"), p = $(".rwt .turn p"); if (h.textContent !== m[0]) { h.textContent = m[0]; p.textContent = m[1]; } clearTimeout(RS.wt); RS.wt = setTimeout(() => S.scr === "rroom" && !RS.d && draw(), 1000); return;
    }
    if (d.consulta) return rconsulta(d); if (d.faltan) return resperan(d); if (d.juego !== "bingo" && d.fase !== "espera") return d.pausa ? rpausa(d) : d.fase === "fin" ? RV[d.juego + "Fin"](d) : RV[d.juego](d);
    const J = RJ[d.juego], jefe = d.adm === d.yo, off = RS.st !== "on", pill = `<div class="roff" ${off ? "" : "hidden"}>${ESP.cara(RS.d.juego)}${Date.now() - RS.t0 > 6000 ? navigator.onLine === false ? "Sin internet…" : "Preparando la sala…" : "Reconectando…"}</div>`, cabe = (t, s) => `<div class="top"><button class="ico dk" data-a="rexit" aria-label="Salir">${I(IC.x)}</button><div class="vh"><b>${t}</b><span>${s}</span></div><button class="ico dk rjb" data-a="rjug" aria-label="Ver jugadores">${I("M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2 20q0-6 6-6t6 6M16 4.500a3.300 3.300 0 0 1 0 6.200M18 14.300q4 1 4 5.700", 27)}<em>${d.jug.filter(j => j.on).length}</em></button></div>`;
    if (d.fase === "espera" || d.fase === "fin") {
      const fin = d.fase === "fin", c = d.cfg, bg = fin ? SUN : J.bg, bin = d.juego === "bingo", nf = Math.max(0, J.min - d.jug.length); theme(bg);
      app.innerHTML = `<div class="full rlb" style="--bg:${bg};--fg:${fin ? INK : J.fg || "#fff"}">${cabe(fin ? "Fin de la ronda" : bin ? "Sala de Bingo" : J.n, `${d.jug.length} ${d.jug.length === 1 ? "jugador" : "jugadores"}`)}${pill}
        ${fin ? `<div class="turn" style="flex:none;padding:10px 0"><div class="pop">${T(RED, "yay", { arms: "up", hat: "bingo" })}</div><h1 class="big" style="font-size:clamp(36px,11vw,54px)">${d.gan.length ? "¡Bingo!" : "Nadie cantó"}</h1></div><div class="rows lt">${d.gan.map(g => `<div>${rT(g, "yay", { cls: "av" })}<div class="nm"><b>${esc(g.n)}</b><span>${NPR[c.prz[g.p]][0]}, con ${g.i} dibujos</span></div></div>`).join("")}</div>`
          : `<div class="rcod"><span>Código de la sala</span><b>${d.sala}</b><p>En sus celulares: Te Toca, Unirme a una sala, y escriben este código.</p><button class="btn white sm" data-a="rinv">Invitar</button></div>`}
        <div class="rpl">${d.jug.map(j => `<span data-fl="p:${j.id}" class="${j.on ? "" : "off"}">${rT(j, j.on ? "side" : "meh", { cls: "av" })}${esc(j.n)}${j.id === d.adm ? "<b>Administra</b>" : ""}${bin && j.nc !== 1 ? `<i>${j.nc ? `${j.nc} cartones` : "solo mira"}</i>` : ""}</span>`).join("")}</div>
        ${!fin && J.espera ? J.espera(d) : ""}<div class="rcfg">${bin ? `<p class="lb">Mis cartones</p><div class="seg">${[0, 1, 2, 3, 4].map(v => `<button data-a="rnc" data-v="${v}" aria-pressed="${d.nc === v}">${v || "Solo miro"}</button>`).join("")}</div>` : ""}<button class="link" data-a="rset">${J.res(c)}</button></div>
        <div class="stick" style="background:linear-gradient(transparent,${bg} 34%)">${jefe ? `<button class="btn ${fin ? "" : "sun"}" data-a="rgo" aria-disabled="${!!nf}">${nf ? `Falta${nf > 1 ? "n" : ""} ${nf} ${nf > 1 ? "jugadores" : "jugador"}` : fin ? "Otra ronda" : "Empezar"}</button>` : `<div class="rwtg">${T(fin ? BLUE : SUN, "side", { cls: "av" })}<p>${esc(rjefe(d).n)} ${fin ? "puede iniciar otra ronda" : "inicia cuando estén todos"}</p></div>`}</div></div>`;
      return;
    }
    const u = d.sal.at(-1), pr = NPR[d.cfg.prz[d.p]][0], c = d.car[RS.k || 0], w = rgana(d), sal = new Set(d.sal), au = d.cfg.auto;
    if (d.fase === "premio") {
      const g = d.gan.filter(x => x.p === d.p), yo = g.some(x => x.id === d.yo), last = d.p + 1 >= d.cfg.prz.length, puedo = !yo && d.falta === 0; theme(SUN);
      app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}">${cabe(pr, `Salieron ${d.sal.length} de ${d.tot}`)}${pill}<div class="turn"><div class="rwin">${g.slice(0, 3).map(x => rT(x, "yay", { arms: "up", hat: "bingo" })).join("")}</div><h1 class="big">${yo && g.length === 1 ? "¡Ganaste!" : ly(g.map(x => esc(x.n)))}</h1><p class="te">${yo && g.length === 1 ? `Completaste ${NPR[d.cfg.prz[d.p]][1]}` : `${g.length > 1 ? "Empataron" : "Cantó bingo"}: ${pr.toLowerCase()}`}</p><p>${last ? "Era el último premio." : `Sigue ${NPR[d.cfg.prz[d.p + 1]][0].toLowerCase()}.`}</p></div>
        <div class="vbar rink"><i id="rb"></i></div><div class="nend" style="margin-top:14px!important">${puedo ? `<button class="btn" data-a="rbingo">¡Yo también tengo bingo!</button>` : ""}<button class="btn ${puedo ? "white sm" : "ink"}" data-a="rseg">${jefe ? "Seguir ahora" : d.pausa ? `En pausa: ${esc(rjefe(d).n)} la reanuda` : "Sigue solo en unos segundos"}</button></div></div>`; return;
    }
    theme(FON);
    app.innerHTML = `<div class="scr nmy rpy">${cabe(pr, d.sal.length ? `${d.sal.length} de ${d.tot} dibujos` : "Va a empezar")}${pill}
      <div class="rcl"><div class="rim ${RS.pop ? "pop" : ""}">${u ? rfoto(u) : T(SUN, "yay", { hat: "bingo", arms: "wave" })}</div><div class="rin"><h1>${u ? rnom(u) : "¡Prepárense!"}</h1><div class="rmi">${d.sal.slice(-5, -1).reverse().map(s => `<div>${rfoto(s)}</div>`).join("")}<button data-a="rall">Todos</button></div></div>${au ? `<div class="vbar"><i id="rb" ${d.pausa ? 'style="visibility:hidden"' : ""}></i></div>` : ""}</div>
      ${d.car.length > 1 ? `<div class="seg" style="margin-top:12px">${d.car.map((x, i) => { const m = S.rm.m[x.id] || [], pe = !d.cfg.sola && x.k.some((s, q) => sal.has(s) && !m.includes(q)); return `<button data-a="rtab" data-v="${i}" aria-pressed="${i === (RS.k || 0)}">Cartón ${i + 1}${pe ? " •" : ""}</button>`; }).join("")}</div>` : ""}
      ${c ? ngrid(c.k, d.cfg.n, "my", (s, i) => { const on = d.cfg.sola ? sal.has(s) : (S.rm.m[c.id] || []).includes(i), wi = w && w.c === c && w.w.includes(i); return `<button data-a="rmark" data-v="${i}" aria-pressed="${on}" class="${wi ? "win" : ""}"><i class="ph">${rfoto(s)}</i><b>${rnom(s)}</b>${on ? `<u>${T(AV[(d.jug.find(j => j.id === d.yo) || rme()).c % AV.length], wi ? "yay" : "wink")}</u>` : ""}</button>`; }) : `<div class="turn">${T(BLUE, "side")}<p>Estás mirando esta ronda. En la próxima puedes pedir un cartón.</p></div>`}
      <p class="nmsg ${w ? "yes" : ""}">${w ? `¡Tienes ${pr.toLowerCase()}! Toca ¡Bingo! ya.` : d.pausa ? `En pausa. ${jefe ? `Están ${d.jug.filter(j => j.on).length} de ${d.jug.length}. Toca Seguir cuando quieran.` : `${esc(rjefe(d).n)} la reanuda.`}` : d.cfg.sola ? "Tu cartón se marca solo." : "Toca cada dibujo cuando salga."}</p>
      <div class="foot"><div class="nbt" ${jefe ? "" : 'style="grid-template-columns:1fr"'}><button class="btn ${w ? "rok" : ""}" data-a="rbingo">¡Bingo!</button>${jefe ? au || d.pausa ? `<button class="btn white" data-a="rpause">${d.pausa ? "Seguir" : "Pausar"}</button>` : `<button class="btn white" data-a="rnext">Siguiente</button>` : ""}</div></div></div>`;
  }
});
Object.assign(SH, {
  rjug() { const d = RS.d, jefe = d.adm === d.yo; open("rjug", `Sala ${d.sala}`, `<div class="rows lt gy">${d.jug.map(j => `<div class="${j.on ? "" : "lose"}">${rT(j, j.on ? "side" : "meh", { cls: "av" })}<div class="nm"><b>${esc(j.n)}${j.id === d.yo ? " (tú)" : ""}</b><span>${[j.id === d.adm ? "administra" : "", !j.on ? "sin conexión" : "", RJ[d.juego].nota(j, d)].filter(Boolean).join(", ").replace(/^./, x => x.toUpperCase()) || "En la sala"}</span></div>${jefe && j.id !== d.yo ? `<button class="link" data-a="rmas" data-v="${j.id}">Opciones</button>` : ""}</div>`).join("")}</div>
    ${d.juego === "bingo" ? `<div style="margin:18px 0"><p class="lb" style="font-weight:700;margin:0 0 8px">Voz en este celular</p><div class="seg gr"><button data-a="rvoz" data-v="1" aria-pressed="${rvoz()}">Dice los dibujos</button><button data-a="rvoz" data-v="0" aria-pressed="${!rvoz()}">En silencio</button></div></div>` : `<div class="rjb2"><button class="btn white sm" data-a="${RJ[d.juego].ayuda}">${I(IC.help, 24)}Cómo se juega</button>${jefe && !["espera", "fin"].includes(d.fase) ? `<button class="btn white sm" data-a="rpause2">${d.pausa ? "Seguir la partida" : "Pausar la partida"}</button>${d.juego === "poker" && d.fase === "mano" && !d.pausa ? `<button class="btn white sm" data-a="rac" data-v="anular">Anular esta ronda</button>` : ""}${d.pausa || d.juego === "poker" && (d.fase !== "mano" || d.g.n > 1) ? "" : `<button class="btn white sm" data-a="rfin">Terminar la partida</button>`}` : ""}</div>`}<button class="btn ink" data-a="close">Volver</button>`); },
  rset() { const d = RS.d, c = d.cfg; open("rset", "Ajustes de la sala", d.adm !== d.yo ? `<p>Los cambia ${esc(rjefe(d).n)}, que administra la sala.</p><button class="btn ink" data-a="close">Volver</button>` : `<div class="opts" style="margin:14px 0 20px">${RJ[d.juego].conf(c, "rcs")}</div>${RJ[d.juego].cats ? `<div class="rct">${RJ[d.juego].cats()}</div>` : ""}<button class="btn ink" data-a="close">Listo</button>`); }
});
const rseg = (a, k, v, arr) => `<div class="seg gr">${arr.map(([x, l]) => `<button data-a="${a}" data-k="${k}" data-v='${JSON.stringify(x)}' aria-pressed="${v === x}">${l}</button>`).join("")}</div>`;
const rcfg = (c, a) => `<div><span class="lb">Cartones</span>${rseg(a, "n", c.n, [[3, "3 × 3, rápido"], [4, "4 × 4, clásico"]])}</div><div><span class="lb">Se gana con (en orden)</span><div class="seg gr">${Object.entries(NPR).map(([k, [n]]) => `<button data-a="${a}" data-k="prz" data-v='"${k}"' aria-pressed="${c.prz.includes(k)}">${n}</button>`).join("")}</div></div>
  <div><span class="lb">Sale un dibujo</span>${rseg(a, "auto", c.auto, [[0, "A mano"], [5, "5 s"], [8, "8 s"], [12, "12 s"]])}</div><div><span class="lb">Los cartones</span>${rseg(a, "sola", c.sola, [[false, "Cada uno marca"], [true, "Se marcan solos"]])}</div>`;
const rcfgset = (c, k, v) => { v = JSON.parse(v); if (k !== "prz") return { ...c, [k]: v }; const p = c.prz.includes(v) ? c.prz.filter(x => x !== v) : [...c.prz, v]; return p.length ? { ...c, prz: Object.keys(NPR).filter(x => p.includes(x)) } : (toast("Deja al menos una forma de ganar"), c); };
const rforma = () => { const m = rme(), l = S.players; return `<section class="sec"><h2>¿Quién eres?</h2>${l.length ? `<div class="chips lch">${l.map(p => `<button class="chip" data-a="rwho" data-v="${p.id}" aria-pressed="${m.n === p.name}">${av(p)}<span>${esc(p.name)}</span></button>`).join("")}</div>` : ""}<input class="rnm" id="rnm" maxlength="14" placeholder="${l.length ? "O escribe tu nombre" : "Escribe tu nombre"}" value="${esc(m.n)}" autocomplete="off" autocapitalize="words" aria-label="Tu nombre"></section>`; };
const rlisto = () => { const e = $("#rnm"); if (e) rme().n = e.value.trim(); if (!rme().n) { toast("Dinos quién eres"); if (e) e.focus(); return false; } if (!rurl()) { toast(SINSALA); return false; } if (navigator.onLine === false) { toast(PANT.bingo === S.scr ? "No hay internet. Usa el modo Sin internet" : "No hay internet. Puedes jugar con Un celular"); return false; } save(); wake(); bigScreen(); return true; };
const rlink = () => `${window.TT_PAGINA || location.href.split(/[?#]/)[0]}?sala=${RS.d.sala}`;
// Al azar, pero nunca lo mismo dos veces seguidas
const sortea = (k, n) => { const u = S[k]; S[k] = u == null || u >= n ? Math.random() * n | 0 : (u + 1 + (Math.random() * (n - 1) | 0)) % n; save(); return S[k]; };
// La invitación se dibuja apenas termina de subir la ventana, para que al tocar salga al instante
let invi = null; const prepinv = ms => { const { juego: j, sala: c } = RS.d, n = sortea("inva", CONVITE.n); invi = { k: c + j, n, f: new Promise(r => setTimeout(r, ms || 0)).then(() => CONVITE.foto(j, c, n)) }; invi.f.catch(() => 0); };
// La de la app se empieza a dibujar apenas el dedo toca Compartir
let iapp = null; const prepapp = () => { if (iapp) return; const n = sortea("ival", CONVITE.napp); iapp = { n, f: CONVITE.fotoApp(n) }; iapp.f.catch(() => 0); };
document.addEventListener("pointerdown", e => e.target.closest('[data-a="share"]') && prepapp(), { passive: true });
// foto: una imagen para acompañar el mensaje. Devuelve false si este celular no puede mandar fotos
// Si tocan dos veces seguidas, la segunda no estorba a la ventana que ya se abrió (InvalidStateError)
const yaesta = e => !!e && (e.name === "AbortError" || e.name === "InvalidStateError");
const compartir = async (t, u, foto) => {
  const text = `${t}\n${u}`;
  if (foto) { const d = { files: [foto], text }; try { if (!navigator.canShare || !navigator.canShare(d)) return false; await navigator.share(d); return true; } catch (e) { return yaesta(e); } }
  if (navigator.share) try { return await navigator.share({ title: "Te Toca", text }); } catch (e) { if (yaesta(e)) return; }
  try { await navigator.clipboard.writeText(text); toast("Mensaje copiado. Pégalo donde quieras"); } catch { toast(RS.d ? "No se pudo compartir. Dicta el código" : "No se pudo compartir"); }
};
Object.assign(A, {
  gru: v => { const e = $("#gru-" + v); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 14, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); },
  share: async () => { prepapp(); const { n, f } = iapp; iapp = null; let q = null; try { q = await f; } catch {} if (!q || !await compartir(CONVITE.textoApp(n), window.TT_PAGINA, q)) await compartir(CONVITE.textoApp(n), window.TT_PAGINA); },
  rshare: async () => { const d = RS.d; if (!invi || invi.k !== d.sala + d.juego) prepinv(); const q = invi, t = CONVITE.texto(d.juego, d.sala, q.n), u = rlink(); let f = null; try { f = await q.f; } catch {} if (!f || !await compartir(t, u, f)) await compartir(t, u); if (RS.d) prepinv(); },
  rinv: () => { prepinv(400); const q = qrcode(0, "M"); q.addData(rlink()); q.make(); open("rinv", `Sala ${RS.d.sala}`, `<p>De cerca, que escaneen este QR con la cámara o desde Unirme a una sala. De lejos, envíales la invitación.</p><div class="qr">${q.createSvgTag({ cellSize: 8, margin: 0, scalable: true })}</div><div style="display:grid;gap:14px"><button class="btn" data-a="rshare">Enviar invitación</button><button class="btn ink" data-a="close">Volver a la sala</button></div>`); },
  rwho: v => { const p = P(+v); S.set.rme = { n: p.name, c: p.c % 8 }; keep(); }, rtipo: v => { rnomb(); S.set.rtipo = v; keep(); }, rcs0: (v, b) => { rnomb(); const j = rj(); rcput(j, rcmod(j, rcget(j), b.dataset.k, v)); keep(); },
  rcrear: () => { const j = rj(), x = RJ[j].falta && RJ[j].falta(); if (x) return toast(x); if (!rlisto()) return; RS.desde = S.scr; RS.j = j; S.rm = null; rcon({ t: "crear", juego: j, n: rme().n, c: rme().c, cfg: { ...rcget(j), casa: null } }); go("rroom"); },
  rvolver: () => { if (!S.rm) return toast("No tienes ninguna sala abierta"); if (!rurl()) return toast(SINSALA); RS.desde = S.scr; RS.d = null; RS.req = null; RS.t0 = Date.now(); rcon(); go("rroom"); },
  rcancel: () => { rstop(); RS.req = null; RS.st = "off"; go(RS.desde && RS.desde !== "rroom" ? RS.desde : "runir"); },
  rcs: (v, b) => { RS.d.cfg = rcmod(RS.d.juego, RS.d.cfg, b.dataset.k, v); rcput(RS.d.juego, RS.d.cfg); save(); ract("ajustes", RS.d.cfg); rsets(); }, rset: () => SH.rset(), rjug: () => SH.rjug(), rnc: v => ract("cartones", +v),
  rgo: () => { const d = RS.d; if (d.jug.length < RJ[d.juego].min) return toast("Invita a más personas con el código o el QR"); if (d.juego !== "bingo") { const x = RJ[d.juego].falta(); if (x) { SH.rset(); return toast(x, 1); } wake(); bigScreen(); return ract("empezar", RJ[d.juego].mazo(d)); } if (!d.jug.some(j => j.nc)) return toast(RE.sincartones); const c = BINGO.codigo(d.cfg.n, NH, Math.random); ract("empezar", BINGO.mazo(c, NH)); },
  rnext: () => ract("siguiente"), rpause: () => ract("pausa", !RS.d.pausa), rpause2: () => { shutSheet(); ract("pausa", !RS.d.pausa); }, rseg: () => RS.d.adm === RS.d.yo ? ract("seguir") : toast(RS.d.pausa ? "La reanuda quien administra" : "Sigue solo en unos segundos"), rtab: v => { RS.k = +v; keep(); },
  rmark: (v, b) => { const d = RS.d, c = d.car[RS.k || 0], i = +v, m = S.rm.m[c.id] || []; if (d.cfg.sola) return toast("Tu cartón se marca solo"); if (!d.sal.includes(c.k[i])) { b.classList.remove("nop"); void b.offsetWidth; b.classList.add("nop"); return toast("Ese dibujo aún no sale"); } const a = !!rgana(d); S.rm.m[c.id] = m.includes(i) ? m.filter(x => x !== i) : [...m, i]; buzz(15); const w = !a && rgana(d); keep(); if (!m.includes(i)) nsella(i); if (w) { SND.en(200, "tachan"); buzz([60, 50, 120]); if (w.c === c) nfila(w.w); } },
  rbingo: () => { const d = RS.d; if (d.fase === "juego" && !d.cfg.sola && !rgana(d)) return toast(d.car.length ? `Aún no marcas ${NPR[d.cfg.prz[d.p]][1]}` : "No tienes cartón en esta ronda"); ract("bingo"); },
  rall: () => { const d = RS.d; open("rall", `Ya salieron ${d.sal.length}`, `${d.sal.length ? `<div class="nall">${d.sal.slice().reverse().map(k => `<div>${rfoto(k)}<b>${rnom(k)}</b></div>`).join("")}</div>` : "<p>Todavía no sale ninguno.</p>"}<button class="btn ink" data-a="close">Cerrar</button>`); },
  rvoz: v => { if (v === "1" && !nvoice()) return toast("Este celular no tiene voz en español"); S.set.rvoz = v === "1"; save(); SH.rjug(); },
  rmas: v => { const j = RS.d.jug.find(x => x.id === v); if (!j) return; open("rmas", esc(j.n), `<div style="display:grid;gap:14px;margin-top:14px"><button class="btn sun" data-a="rced" data-v="${v}">Que administre</button>${RS.d.juego === "poker" && ["espera", "fin"].includes(RS.d.fase) ? `<div class="row"><button class="btn white sm" data-a="rmov" data-v="${v}" data-d="-1">Sentar antes</button><button class="btn white sm" data-a="rmov" data-v="${v}" data-d="1">Sentar después</button></div>` : ""}<button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="rkick" data-v="${v}">Sacar de la sala</button><button class="btn ink" data-a="rjug">Volver</button></div>`); }, rced: v => { ract("ceder", v); shutSheet(); }, rkick: v => { ract("sacar", v); shutSheet(); },
  rexit: () => open("rexit", "¿Salir de la sala?", `<p>Si solo quieres mirar otra cosa, puedes dejar la app abierta y volver: tu lugar se guarda.${RS.d.juego === "poker" && RS.d.g ? " Tus cuentas quedan en la sala." : ""}</p>${RS.d.b && RS.d.fase === "juego" && (RJ[RS.d.juego].mo ? RS.d.libre : !(RS.d.b.cu[RS.d.yo] > 0)) ? `<p style="margin-top:8px"><b>Los demás siguen jugando sin problema.</b></p>` : !["espera", "fin"].includes(RS.d.fase) && RS.d.jug.length > 1 ? `<p style="margin-top:8px"><b>${RS.d.jug.length - 1 < RS.d.min ? `Si sales, la partida termina para todos: se necesitan ${RS.d.min} jugadores.` : "Si sales, los demás votarán si siguen sin ti."}</b></p>` : ""}<div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="rbye">Salir de la sala</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Quedarme</button></div>`),
  rbye: () => { renv({ t: "salir" }); const w = RS.ws; RS.ws = null; if (w) { w.onclose = w.onmessage = null; setTimeout(() => { try { w.close(); } catch {} }, 300); } clearInterval(RS.pg); rfuera(); }
});
/* ---------- lector de QR ---------- */
const QRI = "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10";
const RQ = { on: null }; // cámara encendida
const rqcod = t => { const m = /[?&]sala=([a-z]{4})(?:&|#|$)/i.exec(t || "") || /^\s*([a-z]{4})\s*$/i.exec(t || ""); return m ? m[1].toUpperCase() : null; };
const rqlib = () => window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const e = document.createElement("script"); e.src = "jsqr.js"; e.onload = ok; e.onerror = no; document.head.append(e); });
const rqstop = () => { const q = RQ.on; RQ.on = null; if (q) { clearTimeout(q.tm); if (q.s) q.s.getTracks().forEach(t => t.stop()); } };
const rqmsg = (t, mal) => { const e = $("#qm"); if (e) { e.textContent = t; e.classList.toggle("neg", !!mal); } };
function rqlee(src, w, h, max = 720) { // busca un QR en una foto o en un cuadro de la cámara
  const k = Math.min(1, max / Math.max(w, h)), c = RQ.c || (RQ.c = document.createElement("canvas")); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(src, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), q = jsQR(d.data, c.width, c.height, { inversionAttempts: "dontInvert" }); return q && q.data;
}
function rqok(t) { const c = rqcod(t); if (!c) { rqmsg("Ese QR no es de una sala de Te Toca", 1); return false; } rqstop(); buzz([40, 40, 80]); SND.ok(); RS.pre = c; close(); if (rme().n) rentrar(c); else { toast("Dinos quién eres y toca Entrar", 1); const e = $("#rnm"); if (e) { e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true }); } } return true; }
async function rqabre() {
  open("rqr", "Escanear QR", `<div class="qcam"><video id="qv" playsinline muted autoplay></video><i></i></div><p id="qm" role="status" style="text-align:center;font-weight:700;margin:12px 0 16px">Abriendo la cámara…</p><div style="display:grid;gap:14px"><label class="btn white" style="box-shadow:inset 0 0 0 3px ${INK};cursor:pointer">Usar una foto del QR<input type="file" id="qfile" accept="image/*" hidden></label><button class="btn ink" data-a="close">Mejor escribo el código</button></div>`);
  const q = RQ.on = { s: null, tm: 0 }; try { await rqlib(); } catch { return rqmsg("No se pudo abrir el lector. Escribe el código de 4 letras", 1); }
  try { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: "NotFoundError" }; const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); if (RQ.on !== q || !$("#qv")) return s.getTracks().forEach(t => t.stop()); q.s = s; const v = $("#qv"); v.srcObject = s; await v.play().catch(() => {}); }
  catch (e) { if (RQ.on === q) { const b = $(".qcam"); if (b) b.classList.add("no"); rqmsg(e && e.name === "NotAllowedError" ? "La cámara no tiene permiso. Actívalo en los ajustes del sitio, o usa una foto" : e && e.name === "NotReadableError" ? "Otra app está usando la cámara. Ciérrala y prueba de nuevo" : "No se pudo usar la cámara aquí. Prueba con una foto o escribe el código", 1); } return; }
  rqmsg("Apunta al QR del otro celular");
  const mira = () => { const v = $("#qv"); if (RQ.on !== q) return; if (!v || document.hidden) return rqstop(); if (v.videoWidth) { let t = null; try { t = rqlee(v, v.videoWidth, v.videoHeight); } catch {} if (t && rqok(t)) return; } q.tm = setTimeout(mira, 140); }; mira();
}
document.addEventListener("visibilitychange", () => { if (document.hidden && sheet.dataset.k === "rqr" && RQ.on && RQ.on.s) { rqstop(); close(); } });
document.addEventListener("change", async e => {
  if (e.target.id !== "qfile" || !e.target.files[0]) return; rqmsg("Leyendo la foto…"); try { await rqlib(); const b = await createImageBitmap(e.target.files[0]); if (!rqok(rqlee(b, b.width, b.height) || rqlee(b, b.width, b.height, 1500) || "")) rqmsg("No encontramos un QR de Te Toca en esa foto", 1); } catch { rqmsg("No se pudo leer esa foto", 1); } e.target.value = "";
});
/* ---------- salas de los demás juegos ---------- */
// Cada juego de sala dice cómo se ajusta, qué contenido manda al empezar y qué se ve en cada fase
const PANT = { bingo: "nset", impostor: "isetup", probable: "qsetup", trivia: "vsetup", poker: "ksetup" };
const rj = () => S.scr === "rroom" && RS.d ? RS.d.juego : Object.keys(PANT).find(k => PANT[k] === S.scr) || "bingo";
const rcget = j => j === "bingo" ? S.set.rcfg : S.set.rcfgs[j], rcput = (j, c) => { j === "bingo" ? S.set.rcfg = c : S.set.rcfgs[j] = c; };
const rcmod = (j, c, k, v) => j === "bingo" ? rcfgset(c, k, v) : (n => n.sb * 2 > n.pozo ? (toast(`Con ${soles(n.pozo)}, la ciega chica puede ser hasta ${soles(PK.r2(n.pozo / 2))}`), c) : n)({ ...c, [k]: JSON.parse(v) });
const enSala = j => S.set.modos[j] === "sala";
const modoSeg = (j, uno) => `<section class="sec" style="margin-top:18px"><div class="seg"><button data-a="modo" data-k="${j}" data-v="uno" aria-pressed="${!enSala(j)}">Un celular</button><button data-a="modo" data-k="${j}" data-v="sala" aria-pressed="${enSala(j)}">Varios celulares</button></div><p style="margin-top:9px">${enSala(j) ? "Cada uno juega desde el suyo, en la misma sala. Necesita internet." : `${uno} Funciona sin internet.`}</p></section>`;
const rcodigo = () => `<section class="sec ncode"><h2>Código de la sala</h2><form data-f="rcod"><input id="rcod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" aria-label="Código de la sala" value="${RS.pre || ""}"><button class="btn" style="margin-top:14px">Entrar</button></form><button type="button" class="btn white" style="margin-top:14px" data-a="rqr">${I(QRI, 26)}Escanear QR</button></section>`;
const rvolv = () => `<button class="btn white sm" style="margin:16px 0 20px" data-a="rvolver">${S.rm ? `Volver a la sala ${S.rm.sala}` : "Volver a mi última sala"}</button>`;
// Crear o unirse: igual en todos los juegos
const rpanel = (j, hat, conf, falta) => { const cr = S.set.rtipo !== "unir"; return `<section class="sec" style="margin-top:14px"><div class="nrol"><button data-a="rtipo" data-v="crear" aria-pressed="${cr}">${T(BLUE, "yay", { arms: "wave" })}<b>Crear sala</b><span>Recibes un código para invitar</span></button><button data-a="rtipo" data-v="unir" aria-pressed="${!cr}">${T(RED, "side", { hat })}<b>Unirme</b><span>Escribes el código de la sala</span></button></div></section>${rforma()}${cr ? `${conf}${rvolv()}<div class="foot"><button class="btn" data-a="rcrear" ${falta ? 'aria-disabled="true"' : ""}>${falta || "Crear sala"}</button></div>` : rcodigo() + rvolv()}`; };
const ropt = (a, l, k, v, arr) => `<div><span class="lb">${l}</span>${rseg(a, k, v, arr)}</div>`;
const rotro = (k, v, arr, l) => `<label class="other"><span>${l}</span><input aria-label="Otro monto" type="number" inputmode="decimal" min="0" step="any" data-rn="${k}" value="${arr.includes(v) ? "" : v}" placeholder="Otro" aria-label="${l}"></label>`;
const rsegs = t => t ? `${t} s para votar` : "sin límite para votar", rmin = t => t ? `${t / 60} min para conversar` : "conversación libre";
const qcatG = () => { const on = qon(); return `<div class="cats">${QT.map(([k, n, bg, fg, f]) => `<button class="cat" style="--bg:${bg};--fg:${fg}" data-a="qcat" data-v="${k}" aria-pressed="${on.includes(k)}">${f()}<b>${n}</b><i>${I(IC.ok, 18, INK)}</i></button>`).join("")}</div>`; };
const vcatG = () => { const on = von(); return `<div class="cats">${Object.entries(VC).map(([k, [nm, bg, fg, f]]) => `<button class="cat" style="--bg:${bg};--fg:${fg}" data-a="vcat" data-v="${k}" aria-pressed="${on.includes(k)}">${f()}<b>${nm}</b><i>${I(IC.ok, 18, INK)}</i></button>`).join("")}</div>`; };
const RJ = {
  bingo: { n: "Bingo", min: 2, bg: TEAL, hat: "bingo", ayuda: "nhow", conf: (c, a) => rcfg(c, a), res: c => `${c.n} × ${c.n}, ${ly(c.prz.map(p => NPR[p][0].toLowerCase()))}, ${c.auto ? `cada ${c.auto} s` : "a mano"}${c.sola ? ", se marca solo" : ""}`, nota: j => j.f == null ? "" : j.f === 0 ? "completó el premio" : j.f === 1 ? "le falta 1" : `le faltan ${j.f}` },
  probable: { n: "¿Quién es más probable?", min: 3, bg: PURP, hat: "mias", ayuda: "qhow", cats: () => `<h2>Temas</h2>${qcatG()}<p style="margin-top:12px">${qon().includes("picantes") ? "Picantes está encendido: mejor sin niños en la sala." : "Picantes está apagado."}</p>`,
    conf: (c, a) => ropt(a, "Cuántas frases", "max", c.max, [[10, 10], [20, 20], [30, 30], [0, "Libre"]]) + ropt(a, "Tiempo para votar", "t", c.t, [[20, "20 s"], [30, "30 s"], [0, "Libre"]]), res: c => `${c.max ? `${c.max} frases` : "Frases sin límite"}, ${rsegs(c.t)}`,
    falta: () => qon().length ? "" : "Elige un tema", nota: (j, d) => d.fase === "voto" ? j.ya ? "ya votó" : "aún no vota" : "",
    mazo: d => { const out = [], ya = new Set(), n = Math.min(80, (d.cfg.max || 55) + 20), all = shuffle(qon().flatMap(k => qlist(k).map(([t, r]) => ({ t, r, k })))), u = S.qused || {}, fila = [...all.filter(x => !u[x.t]), ...all.filter(x => u[x.t])]; let k = ""; while (out.length < n && ya.size < fila.length) { const lib = fila.filter(x => !ya.has(x)), nue = lib.filter(x => !u[x.t]), b = nue.length ? nue : lib, x = b.find(y => y.k !== k) || b[0]; ya.add(x); k = x.k; out.push([x.t.slice(0, 90), x.r]); } return out; } },
  impostor: { n: "Impostor", min: 3, bg: "#151E63", hat: "", ayuda: "ihow", cats: () => `<h2>Categorías <button class="link" data-a="allcats" data-k="icats">${ipicked().length === allCats().length ? "Quitar todas" : "Elegir todas"}</button></h2>${catGrid("icats")}`,
    conf: (c, a) => ropt(a, "Impostores", "imps", c.imps, [[0, "Auto"], [1, 1], [2, 2], [3, 3]]) + ropt(a, "El impostor recibe", "hint", c.hint, [[true, "La categoría"], [false, "Ninguna pista"]]) + ropt(a, "Tiempo para conversar", "t", c.t, [[120, "2 min"], [180, "3 min"], [300, "5 min"], [0, "Libre"]]), res: c => `${c.imps ? `${c.imps} ${c.imps === 1 ? "impostor" : "impostores"}` : "Impostores según cuántos sean"}, ${c.hint ? "con pista" : "sin pista"}, ${rmin(c.t)}`,
    falta: () => ipicked().length ? "" : "Elige una categoría", nota: (j, d) => d.fase === "espera" ? j.p ? `${j.p} ${j.p === 1 ? "punto" : "puntos"}` : "" : j.fuera ? "eliminado" : !j.en ? "mira esta ronda" : d.fase === "voto" ? j.ya ? "ya votó" : "aún no vota" : "",
    mazo: () => { const C = ipicked().map(c => { const w = c.words.map(x => x.split("|")[0]), l = w.filter(x => !S.iused[x]); if (!l.length) w.forEach(x => delete S.iused[x]); return shuffle(l.length ? l : w).slice(0, 8).map(x => ({ w: x.slice(0, 40), c: c.id, cn: c.name, bg: c.bg })); }); return shuffle(C.flat()).slice(0, 80); } },
  trivia: { n: "Trivia", min: 2, bg: BLUE, hat: "birrete", ayuda: "vhow", cats: () => `<h2>Categorías <button class="link" data-a="vall">${von().length === 7 ? "Quitar todas" : "Elegir todas"}</button></h2>${vcatG()}`,
    conf: (c, a) => ropt(a, "Cuántas preguntas", "n", c.n, [[5, 5], [10, 10], [15, 15]]) + ropt(a, "Tiempo para responder", "t", c.t, [[15, "15 s"], [20, "20 s"], [30, "30 s"]]), res: c => `${c.n} preguntas, ${c.t} s para responder`,
    falta: () => von().length ? "" : "Elige una categoría", nota: (j, d) => d.fase === "espera" ? "" : `${j.p || 0} puntos${d.fase === "pregunta" ? j.ya ? ", ya respondió" : ", pensando" : ""}`,
    mazo: d => { const D = [1, 2, 2, 3, 2, 1, 2, 3, 1, 3], u = S.vused = S.vused || {}, ya = new Set(); let cs = []; return Array.from({ length: d.cfg.n }, (_, i) => { if (!cs.length) cs = shuffle(von()); const c = cs.pop(), dd = D[i % D.length], all = TRI[c].filter(q => q[0] === dd && !ya.has(q[1])); let l = all.filter(q => !u[q[1]]); if (!l.length) { all.forEach(q => delete u[q[1]]); l = all; } const q = shuffle(l)[0]; ya.add(q[1]); return { c, d: dd, t: q[1], a: q[2], o: q.slice(2, 6), img: q[6] && FOTOS[q[6]] ? q[6] : null }; }); } },
  poker: { n: "Poker", min: 3, bg: FELT, hat: "poker", ayuda: "khow", res: c => `Empiezan con ${soles(c.pozo)}, ciegas de ${soles(c.sb)} y ${soles(PK.r2(c.sb * 2))}, ${c.rounds ? `${c.rounds} rondas` : "sin límite de rondas"}`,
    conf: (c, a) => ropt(a, "Con cuánto empieza cada uno", "pozo", c.pozo, [5, 10, 20, 50].map(v => [v, soles(v)])) + rotro("pozo", c.pozo, [5, 10, 20, 50], "Otro monto") + ropt(a, "Ciega chica", "sb", c.sb, [.1, .2, .5, 1].map(v => [v, soles(v)])) + rotro("sb", c.sb, [.1, .2, .5, 1], `La grande será ${soles(PK.r2(c.sb * 2))}`) + ropt(a, "Rondas", "rounds", c.rounds, [[5, 5], [10, 10], [20, 20], [0, "Sin límite"]]) + ropt(a, "Tiempo para cada turno", "t", c.t, [[0, "Libre"], [30, "30 s"], [60, "60 s"]])
      + (S.scr === "rroom" && RS.d ? `<div><span class="lb">Al final, las cuentas</span><div class="chips"><button class="chip" data-a="${a}" data-k="casa" data-v="null" aria-pressed="${!c.casa}"><span style="padding-left:8px">Pagos directos</span></button>${RS.d.jug.map(j => `<button class="chip" data-a="${a}" data-k="casa" data-v='"${j.id}"' aria-pressed="${c.casa === j.id}">${rT(j, "side", { cls: "av" })}<span>Casa: ${esc(j.n)}</span></button>`).join("")}</div></div>` : ""),
    falta: () => "", nota: (j, d) => { const f = d.g && d.g.info[j.id]; return !f ? "" : f.retired ? "descansa" : `tiene ${soles(f.stack)}`; }, mazo: () => null }
};
const rfresco = () => RS.fresco; // recién cambió la pantalla: ahí sí se animan las cosas
const rcabe = (t, s, mas = "") => { const d = RS.d; return `<div class="top"><button class="ico dk" data-a="rexit" aria-label="Salir">${I(IC.x)}</button><div class="vh"><b>${t}</b><span>${s}</span></div>${mas}<button class="ico dk rjb" data-a="rjug" aria-label="Ver jugadores">${I("M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2 20q0-6 6-6t6 6M16 4.500a3.300 3.300 0 0 1 0 6.200M18 14.300q4 1 4 5.700", 27)}<em>${d.jug.filter(j => j.on).length}</em></button></div>`; };
const rpill = () => `<div class="roff" ${RS.st !== "on" ? "" : "hidden"}>${ESP.cara(RS.d.juego)}${Date.now() - RS.t0 > 6000 ? navigator.onLine === false ? "Sin internet…" : "Preparando la sala…" : "Reconectando…"}</div>`;
const rjefa = () => RS.d.adm === RS.d.yo, rbarra = oscuro => RS.d.lim || RS.d.consulta || RS.d.faltan ? `<div class="vbar ${oscuro ? "rink" : ""}" style="flex:none"><i id="rb"></i></div>` : "";
const respera = (txt, c = SUN) => `<div class="rwtg">${T(c, "side", { cls: "av" })}<p>${txt}</p></div>`;
const rfaltan = () => { const f = RS.d.jug.filter(j => j.on && !j.ya && (j.en == null || j.en && !j.fuera)); return f.length ? f.length > 3 ? `Faltan ${f.length}` : `Falta${f.length > 1 ? "n" : ""} ${ly(f.map(j => j.id === RS.d.yo ? "tú" : esc(j.n)))}` : "Listos"; };
const rfull = (bg, fg, cuerpo, pie, cls = "") => { theme(bg); app.innerHTML = `<div class="full rsl ${cls}" style="--bg:${bg};--fg:${fg}">${cuerpo}<div class="stick" style="background:linear-gradient(transparent,${bg} 34%)">${pie}</div></div>`; };
const rpie = (label, c = "") => rjefa() ? `<button class="btn ${c}" data-a="rgo">${label}</button>` : respera(`${esc(rjefe(RS.d).n)} puede iniciar ${label.toLowerCase()}`, BLUE);
const rquien = i => P(i), rcara = (i, f = "side", o = {}) => T(AV[P(i).c % AV.length], f, o), rnoms = a => ly(a.map(i => i === RS.d.yo ? "tú" : esc(P(i).name)));

const RV = {
  // ---- ¿Quién es más probable?
  probable(d) {
    const bg = QBG[(d.n - 1) % QBG.length], fg = lightBg(bg) ? INK : "#fff", cab = rcabe(`Frase ${d.n}${d.inf ? "" : ` de ${d.tot}`}`, d.fase === "voto" ? rfaltan() : "Resultado");
    if (d.fase === "voto") { const mio = RS.voto && RS.voto.n === d.n ? RS.voto.x : d.mio;
      return rfull(bg, fg, `${cab}${rpill()}<div style="margin-top:10px">${rbarra()}</div><div class="rfr"><p class="te">¿Quién es más probable que</p><h1>${esc(d.t)}?</h1></div><div class="vote rvt ${d.jug.length < 7 ? "poc" : ""}">${d.jug.map(j => `<button data-a="rvoto" data-v="${j.id}" aria-pressed="${mio === j.id}" style="--bg:#fff;--fg:${INK}">${rT(j, mio === j.id ? "meh" : "side")}<b>${j.id === d.yo ? "Yo" : esc(j.n)}</b></button>`).join("")}</div>`,
        `<div style="display:grid;gap:12px"><p class="rav">${mio ? "Voto guardado. Puedes cambiarlo hasta que cierre." : "Toca un nombre. Tu voto es secreto."}</p>${rjefa() ? `<div class="row"><button class="btn ${bg === ORANGE ? "ink" : "sun"} sm" data-a="rac" data-v="cerrar">Cerrar votos</button><button class="btn white sm" data-a="rac" data-v="cambiar">Cambiar frase</button></div>` : ""}</div>`); }
    const h = d.hits.at(-1) || { ids: [], c: {} }, V = Object.entries(h.c).sort((a, b) => b[1] - a[1]), tot = V.reduce((a, x) => a + x[1], 0), ult = !d.inf && d.n >= d.tot;
    rfull(FON, INK, `${cab}${rpill()}<div class="turn" style="flex:none;padding:14px 0 4px">${h.ids.length ? `<div class="qcul ${rfresco() ? "pop" : ""}">${h.ids.slice(0, 3).map(i => rcara(i, "meh", { arms: "up" })).join("")}</div><h1 class="big" style="font-size:clamp(36px,10.500vw,56px)">¡${h.ids.length === 1 && h.ids[0] === d.yo ? "Tú" : ly(h.ids.map(i => esc(P(i).name)))}!</h1><p>Según la sala, es más probable que</p><p class="te">${esc(h.t)}</p><div class="bcard" style="margin-top:12px"><b style="font-size:21px">${h.ids.length > 1 ? "Tienen derecho a defenderse." : QDEF[h.d]}</b></div>` : `<div>${T(BLUE, "wink")}</div><h1 class="big">Nadie votó</h1>`}</div>
      <div class="rbs">${V.map(([i, n]) => `<div>${rcara(i, "side", { cls: "av" })}<span>${esc(P(i).name)}</span><i><u style="width:${n / tot * 100}%"></u></i><b>${n}</b></div>`).join("")}</div>`,
      rjefa() ? `<div style="display:grid;gap:12px"><button class="btn" data-a="rac" data-v="siguiente">${ult ? "Ver los títulos" : "Siguiente frase"}</button>${ult ? "" : `<button class="btn white sm" data-a="rac" data-v="terminar">Terminar y ver títulos</button>`}</div>` : respera(`${esc(rjefe(d).n)} pasa a la siguiente frase`, BLUE));
  },
  probableFin(d) {
    const g = { ids: d.jug.map(j => j.id), hits: d.hits }, R = qtitles(g), top = R.filter(x => x.n && x.n === R[0].n);
    rfull(FON, INK, `${rcabe("Los títulos de hoy", `${d.hits.length} ${d.hits.length === 1 ? "frase" : "frases"}`)}${rpill()}<div class="turn" style="flex:none;padding-top:8px"><div class="${rfresco() ? "pop" : ""}">${rcara((top[0] || R[0]).id, "yay", { arms: "up", hat: "mias" })}</div><h1 class="big" style="font-size:clamp(34px,10vw,50px)">${top.length > 1 ? "¡Empate de votos!" : top.length ? `¡${esc(P(top[0].id).name)}!` : "Nadie sumó"}</h1><p class="te">${top.length ? `${top.length > 1 ? `${ly(top.map(x => esc(P(x.id).name)))}, con ${top[0].n} cada uno` : `La persona más votada, con ${top[0].n} ${top[0].n === 1 ? "frase" : "frases"}`}` : "Todos salieron limpios."}</p></div>
      <div class="rows lt full5" style="margin-top:18px">${R.map(x => `<div><div class="line">${rcara(x.id, "side", { cls: "av" })}<div class="nm"><b>${esc(P(x.id).name)}</b><span>${x.title[0]}</span></div><strong>${x.n}</strong></div><p class="qt">${x.title[1]}</p>${x.why ? `<span class="left">Le tocó: que ${esc(x.why)}</span>` : ""}</div>`).join("")}</div>`, rpie("Otra ronda"));
  },
  // ---- Impostor
  impostor(d) {
    const yo = d.jug.find(j => j.id === d.yo), nadie = !d.juega, cab = (t, s) => rcabe(t, s) + rpill(), qd = `Quedan ${d.qn} y ${d.qi} ${d.qi === 1 ? "es impostor" : "son impostores"}`, falta = rfaltan(), nec = Math.floor(d.jug.filter(j => j.on && j.en && !j.fuera).length / 2) + 1, van = d.jug.filter(j => j.on && j.ya).length;
    if (d.fase === "palabra") { const c = AV[yo.c % AV.length], bg = nadie ? INK : c, fg = lightBg(bg) ? INK : "#fff";
      if (nadie) return rfull(bg, fg, `${cab("Impostor", falta)}<div class="turn">${T(SUN, "side")}<h1 class="big">Miras esta ronda</h1><p>Entraste con la ronda empezada. Juegas en la próxima.</p></div>`, respera(falta));
      return rfull(bg, fg, `${cab("Tu palabra", falta)}<div class="secret" id="hold" role="button" tabindex="0" aria-label="Mantén presionado para ver tu palabra"><div class="back">${T(lightBg(bg) ? INK : SUN, "side")}<h1 class="big">${esc(yo.n)}</h1><p>Mantén presionado aquí para ver tu palabra. Que nadie más mire.</p></div></div>`,
        yo.ya ? respera(`${falta} por ver su palabra`, lightBg(bg) ? INK : SUN) : `<button class="btn ${bg === SUN ? "ink" : "sun"}" id="seen" data-a="rlisto" style="${RS.vio === d.ronda ? "" : "visibility:hidden"}">Ya la vi</button>`); }
    if (d.fase === "charla") return rfull(INK, "#fff", `${cab("A conversar", qd)}<div class="turn">${T(AV[P(d.primero).c % AV.length] === INK ? MINT : AV[P(d.primero).c % AV.length], "yay", { arms: "wave" })}<p class="te">Empieza</p><h1 class="big">${d.primero === d.yo ? "¡Tú!" : esc(P(d.primero).name)}</h1><p>Cada uno dice una palabra relacionada con la secreta, sin delatarla.</p>${d.lim ? `<div class="clock" id="rclk"></div>` : ""}</div>`,
      nadie ? respera(yo.fuera ? "Te sacaron. No digas nada de lo que sabes." : "Miras esta ronda") : `<div class="hold2" id="hold" role="button" tabindex="0"><span class="back">Mantén presionado para ver tu palabra</span></div><button class="btn ${yo.ya ? "white" : "sun"}" style="margin-top:14px" data-a="rlisto">${yo.ya ? "Mejor esperar" : "Quiero votar"}</button><p class="rav">${van ? `${van} de ${nec} para abrir la votación` : `Se vota cuando lo pidan ${nec}`}</p>`);
    if (d.fase === "voto") { const mio = RS.voto && RS.voto.n === d.v0 ? RS.voto.x : d.mio, L = d.jug.filter(j => j.en && !j.fuera && j.id !== d.yo);
      return rfull(FON, INK, `${cab("¿Quién es?", falta)}<div style="margin-top:10px">${rbarra(1)}</div><p style="margin:14px 0">${nadie ? "Están votando." : "Toca a quien creas que es impostor. Tu voto es secreto."}</p><div class="vote rvt ${L.length < 7 ? "poc" : ""}">${L.map(j => { const c = AV[j.c % AV.length], cl = lightBg(c); return `<button data-a="rvoto" data-v="${j.id}" aria-pressed="${mio === j.id}" ${nadie ? "disabled" : ""} style="--bg:${c};--fg:${cl ? INK : "#fff"}">${T(cl ? INK : SUN, mio === j.id ? "meh" : "side")}<b>${esc(j.n)}</b></button>`; }).join("")}</div>`,
        nadie || !mio ? `<p class="rav">${falta}</p>` : `<p class="rav">Votaste por ${esc(P(mio).name)}. Puedes cambiar hasta que voten todos.</p>`); }
    const u = d.ult || {}, votos = u.c ? `<div class="rbs claro">${Object.entries(u.c).sort((a, b) => b[1] - a[1]).map(([i, n]) => `<div>${rcara(i, "side", { cls: "av" })}<span>${esc(P(i).name)}</span><i><u style="width:${n / Object.values(u.c).reduce((a, b) => a + b, 0) * 100}%"></u></i><b>${n}</b></div>`).join("")}</div>` : "";
    if (d.fase === "sale") { const bg = u.id ? u.era ? GREEN : RED : ORANGE, fg = bg === ORANGE ? INK : "#fff";
      return rfull(bg, fg, `${cab("Votación", qd)}<div class="turn">${u.id ? `<div class="${rfresco() ? "pop" : ""}">${T(SUN, u.era ? "mask" : "meh", u.era ? { arms: "up" } : {})}</div><h1 class="big">${u.id === d.yo ? "¡Te sacaron!" : esc(P(u.id).name)}</h1><p class="te">${u.id === d.yo ? "eras" : "era"} ${u.era ? "impostor" : "inocente"}</p><p>${u.era ? `Todavía queda${d.qi > 1 ? "n" : ""} ${d.qi}.` : "El impostor sigue entre ustedes."}</p>` : `<div class="${rfresco() ? "pop" : ""}">${T(INK, "side", { arms: "up" })}</div><h1 class="big">${Object.keys(u.c || {}).length ? "¡Empate!" : "Nadie votó"}</h1><p class="te">No sale nadie</p>`}</div>${votos}`,
        nadie ? respera("Sigue otra ronda de pistas") : `<button class="btn ${yo.ya ? "white" : bg === ORANGE ? "ink" : "sun"}" data-a="rlisto">${yo.ya ? "Esperando a los demás" : "Otra ronda de pistas"}</button><p class="rav">${van} de ${nec} para seguir</p>`); }
    const soy = u.id === d.yo; // adivina: última oportunidad del impostor
    rfull(GREEN, "#fff", `${cab("Última oportunidad", "Lo descubrieron")}<div style="margin-top:10px">${rbarra()}</div><div class="turn"><div class="${rfresco() ? "pop" : ""}">${T(SUN, "mask", { arms: "up" })}</div><h1 class="big">${soy ? "¡Te atraparon!" : esc(P(u.id).name)}</h1><p class="te">${soy ? "Si adivinas la palabra secreta, ganas tú" : "era impostor"}</p>${soy ? `<form data-f="radiv" style="width:100%;margin-top:16px"><input class="rnm" id="rgu" maxlength="40" placeholder="Escribe la palabra" autocomplete="off" aria-label="Palabra secreta"><button class="btn sun" style="margin-top:16px">Esa es</button></form>` : `<p>Está escribiendo cuál cree que es la palabra. No le den pistas.</p>`}</div>${soy ? "" : votos}`, soy ? `<p class="rav">Un solo intento</p>` : respera("Esperando su respuesta"));
  },
  impostorFin(d) {
    const g = d.w, win = d.gana === "inocentes", bg = win ? MINT : SUN, im = d.imp, pt = [...d.jug].sort((a, b) => b.p - a.p);
    rfull(bg, INK, `${rcabe("Fin de la ronda", RJ.impostor.n)}${rpill()}<div class="turn" style="flex:none;padding-top:8px"><h1 class="big" style="font-size:clamp(32px,9.500vw,50px)">${win ? "¡Ganan los inocentes!" : im.length > 1 ? "¡Ganan los impostores!" : "¡Gana el impostor!"}</h1><p>${d.gana === "robo" ? "Lo descubrieron, pero adivinó la palabra." : win ? d.adiv ? `Lo descubrieron y dijo “${esc(d.adiv)}”.` : "Lo descubrieron y no supo la palabra." : "Nadie logró atraparlo a tiempo."}</p>
      <div class="tile ${rfresco() ? "pop" : ""}" style="--t:${g.bg}">${rpal(g)}</div><h2 style="font-size:32px">${esc(g.w)}</h2><p class="te">${im.length > 1 ? "Impostores" : "Impostor"}: ${ly(im.map(i => esc(P(i).name)))}</p></div>
      ${win && d.adiv ? rjefa() ? `<button class="btn white sm" data-a="rac" data-v="valer">Era lo mismo: que gane el impostor</button>` : `<p class="rav">Si era lo mismo, ${esc(rjefe(d).n)} puede dársela por buena.</p>` : ""}<div class="rank small">${pt.map(j => `<div>${rT(j, "side", { cls: "av" })}<span>${esc(j.n)}</span><strong>${j.p}</strong></div>`).join("")}</div>`, rpie("Otra ronda"));
  },
  // ---- Trivia
  trivia(d) {
    const [nm, bg, fg, f] = VC[d.c] || VC.geo, tabla = [...d.jug].sort((a, b) => (b.p || 0) - (a.p || 0)), cab = rcabe(`${nm} ${vstars(d.d)}`, `${d.i + 1} de ${d.n}`);
    if (d.fase === "previa") return rfull(bg, fg, `${cab}${rpill()}<div class="turn"><div class="${rfresco() ? "pop" : ""}">${f()}</div><p class="te">${d.i ? `Pregunta ${d.i + 1}` : "¡Prepárense!"}</p><h1 class="big">${nm}</h1><div class="dl">${vstars(d.d)}<b>${VDIF[d.d]}</b></div></div>`, rbarra());
    if (d.fase === "pregunta") { const mio = RS.voto && RS.voto.n === d.i + "p" + d.ronda ? RS.voto.x : d.mio, ya = mio != null, n = d.jug.filter(j => j.ya).length, on = d.jug.filter(j => j.on).length; theme(bg);
      app.innerHTML = `<div class="full vq" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="rexit" aria-label="Salir">${I(IC.x)}</button><div class="vh"><b>${nm} ${vstars(d.d)}</b><span>${d.i + 1} de ${d.n}</span></div><b class="vs" id="rs"></b></div>${rpill()}${rbarra()}
        <div class="vt">${d.img && FOTOS[d.img] ? `<div class="tile">${vfoto(d.img)}</div>` : ""}<h1>${esc(d.t)}</h1></div>
        <div class="vo">${d.o.map((o, i) => `<button data-a="rresp" data-v="${i}" ${ya ? "disabled" : ""} class="${ya ? i === mio ? "rmi1" : "nn" : ""}"><span>${esc(o)}</span></button>`).join("")}</div><p class="rav" style="min-height:26px">${ya ? `Respuesta enviada. Van ${n} de ${on}` : n ? `Ya respondieron ${n} de ${on}` : "Mientras más rápido, más puntos"}</p></div>`; return; }
    const y = d.yo ? d.jug.find(j => j.id === d.yo) : null, r = d.yoR, pos = tabla.findIndex(j => j.id === d.yo) + 1;
    rfull(bg, fg, `${cab}${rpill()}<div class="rvd ${r && r.ok && !d.nul ? "si" : ""}"><b>${d.nul ? "Pregunta anulada" : !r || r.k == null ? "Sin responder" : r.ok ? "¡Correcto!" : "Incorrecto"}</b><strong>${d.nul ? "" : r && r.pt ? `+${r.pt}` : "+0"}</strong></div><h2 class="rpq">${esc(d.t)}</h2>
      <div class="vo">${d.o.map((o, i) => `<button disabled class="${o === d.a ? "si" : r && r.k === i ? "no" : "nn"}"><span>${esc(o)}</span><em>${d.cu[i] || ""}</em>${o === d.a ? I(IC.ok, 24) : r && r.k === i ? I(IC.x, 24) : ""}</button>`).join("")}</div>
      <div class="rtb">${tabla.slice(0, 5).map((j, i) => rfila(d, j, i)).join("")}${pos > 5 ? rfila(d, y, pos - 1) : ""}</div>`,
      `${rbarra()}${rjefa() ? `<div class="row" style="margin-top:12px"><button class="btn sm ${["his", "art"].includes(d.c) ? "ink" : "sun"}" data-a="rac" data-v="seguir">${d.i + 1 < d.n ? "Siguiente" : "Ver quién ganó"}</button><button class="btn white sm" data-a="rac" data-v="anular" ${d.nul ? "disabled" : ""}>${d.nul ? "Anulada" : "Anular"}</button></div>` : `<p class="rav">${d.i + 1 < d.n ? "La siguiente sale sola" : "Ya viene el resultado"}</p>`}`);
  },
  triviaFin(d) {
    const r = [...d.jug].sort((a, b) => (b.p || 0) - (a.p || 0)), a = r[0], tie = r[1] && r[1].p === a.p, c = AV[a.c % AV.length];
    rfull(FON, INK, `${rcabe("Resultado", `${d.log.length} preguntas`)}${rpill()}<div class="turn" style="flex:none;padding-top:8px"><div class="${rfresco() ? "pop" : ""}">${T(c, "yay", { arms: "up", hat: c === INK ? "mias" : "birrete" })}</div><h1 class="big" style="font-size:clamp(36px,10.500vw,54px)">${tie ? "¡Empate!" : a.id === d.yo ? "¡Ganaste!" : `¡Ganó ${esc(a.n)}!`}</h1><p class="te">Con ${a.p || 0} puntos</p></div>
      <div class="rows lt" style="margin-top:16px">${r.map((p, i) => `<div><strong style="width:1.3em;text-align:center">${i + 1}</strong>${rT(p, i ? "side" : "yay", { cls: "av" })}<div class="nm"><b>${esc(p.n)}</b><span>${p.ok || 0} ${p.ok === 1 ? "acierto" : "aciertos"}, ${p.bad || 0} ${p.bad === 1 ? "error" : "errores"}</span></div><strong style="font-size:25px">${p.p || 0}</strong></div>`).join("")}</div><button class="btn white sm" style="margin-top:14px" data-a="rlog">Ver mis respuestas</button>`, rpie("Revancha"));
  },
  // ---- Poker
  poker(d) {
    const g = d.g; if (d.fase === "res") return RV.pokerRes(d); const R = g.round, end = PK.done(g), yo = g.info[d.yo], p = R.p[d.yo], up = d.mesa.length, k = R.order.indexOf(d.yo), L = k < 0 ? R.order : [...R.order.slice(k + 1), ...R.order.slice(0, k)], mi = R.turn === d.yo && !end, o = end ? null : PK.options(g), H = d.mano, viva = p && !p.fold, ver = RS.cartas; theme(FELT);
    const est = id => { const q = R.p[id]; return [id === R.dealer && "Botón", id === R.cc && "Chica", id === R.cg && "Grande"].filter(Boolean).join(", "); }, live = PK.inHand(g);
    const panel = `${H ? `<button class="rmano ${viva ? "" : "off"}" data-a="rcartas" aria-label="${ver ? "Ocultar mis cartas" : "Ver mis cartas"}"><span class="pcs2">${H.map(c => ver ? big(c, "xl") : `<i class="dorso">${T(SUN, "side")}</i>`).join("")}</span><span class="nm"><b>${ver ? BJ.now(H, d.mesa) : "Tus cartas"}</b><em>${!viva ? "Te retiraste" : p.allin ? "All-in" : `Tienes ${soles(yo.stack)}${p.bet ? `, pusiste ${soles(p.bet)}` : ""}`}</em><small>${ver ? "Toca para ocultar" : "Toca para ver"}</small></span></button>` : `<p class="say">Entras en la próxima ronda, con ${soles(yo ? yo.stack : g.pozo)}.</p>`}
      ${mi ? `${rbarra(1)}<div class="acts">${o.check ? `<button class="btn sm ok" data-a="rap" data-v="call">Pasar</button>` : o.call ? `<button class="btn sm ok" data-a="rap" data-v="call">${yo.stack === o.need ? "All-in" : "Pagar"} ${soles(o.need)}</button>` : ""}${o.raise ? `<button class="btn sm sun" data-a="kraise">Subir</button>` : ""}${o.call && yo.stack === o.need ? "" : `<button class="btn sm ink" data-a="rallin">All-in</button>`}<button class="btn sm" data-a="rap" data-v="fold">Retirarse</button></div>`
        : `<p class="say" style="margin:10px 0 0">${end ? live.length < 2 ? `Todos se retiraron menos <b>${esc(P(live[0]).name)}</b>` : R.street === 3 ? "A mostrar las cartas…" : "Se voltean más cartas…" : `Le toca a <b>${esc(P(R.turn).name)}</b>${(d.jug.find(j => j.id === R.turn) || {}).on ? "" : ", que está sin conexión"}`}</p>${end ? "" : rbarra(1)}`}`;
    app.innerHTML = `<div class="full ktab rkt" style="--bg:${FELT};--fg:#fff">${rcabe(`Ronda ${R.n}${g.rounds ? " de " + g.rounds : ""}`, PK.STREETS[R.street], `<button class="ico dk" data-a="khands" aria-label="Qué mano gana">${I("M5 7l8-3 5 13-8 3zM13 4l6 1-1 9")}</button>`)}${rpill()}
      <div class="felt"><div class="potn"><span>Bote</span><b>${soles(PK.pot(g))}</b></div><div class="board v">${[0, 1, 2, 3, 4].map(i => i < up ? big(d.mesa[i]) : "<i></i>").join("")}</div>${g.auto ? `<p>${esc(P(g.auto.id).name)} no respondió: ${g.auto.k === "fold" ? "se retiró" : "pasó"}</p>` : ""}</div>
      <div class="ksl">${L.map(id => { const q = R.p[id], f = g.info[id], j = d.jug.find(z => z.id === id); return `<div data-q="${id}" class="${q.fold ? "out" : ""} ${id === R.turn && !end ? "now" : ""}">${rcara(id, q.fold ? "meh" : "side", { cls: "av" })}<div><b>${esc(P(id).name)}</b><span>${q.fold ? "Se retiró" : q.allin ? "All-in" : soles(f.stack)}${j && j.on ? "" : ", ausente"}</span>${est(id) ? `<small>${est(id)}</small>` : ""}</div>${q.bet ? `<em>${soles(q.bet)}</em>` : ""}</div>`; }).join("")}</div>
      <div class="kpanel">${panel}</div></div>`; RS.flip = null; kmueve(g, d.sala + d.ronda, up, d.yo);
  },
  pokerRes(d) {
    const g = d.g, r = g.res, yo = g.info[d.yo], lim = g.rounds && g.n >= g.rounds, hay = PK.active(g).filter(i => g.info[i].stack > 0).length, sig = g.n + 1;
    const mios = yo ? `<div class="rmio"><p><b>${yo.retired ? "Estás descansando" : yo.stack ? `Tienes ${soles(yo.stack)}` : "Te quedaste sin dinero"}</b>${yo.added ? `, sumaste ${soles(yo.added)}` : ""}</p><div class="row"><button class="btn white sm" data-a="rsumar">Sumar ${soles(g.pozo)}</button><button class="btn white sm" data-a="rdesc">${yo.retired ? "Volver a jugar" : "Descansar"}</button></div></div>` : "";
    const pie = lim ? rjefa() ? `<div style="display:grid;gap:12px"><button class="btn" data-a="rac" data-v="terminar">Terminar y sacar cuentas</button><div class="row"><button class="btn white sm" data-a="rmasr" data-v="1">5 rondas más</button><button class="btn white sm" data-a="rmasr" data-v="0">Sin límite</button></div></div>` : respera(`Llegaron a la ronda ${g.rounds}. ${esc(rjefe(d).n)} decide si siguen`, BLUE)
      : rjefa() ? `<div style="display:grid;gap:12px"><button class="btn" data-a="rac" data-v="otra" aria-disabled="${hay < 3}">${hay < 3 ? "Se necesitan 3 con dinero" : `Repartir ronda ${sig}`}</button><button class="btn white sm" data-a="rac" data-v="terminar">Terminar y sacar cuentas</button></div>` : respera(hay < 3 ? "Se necesitan 3 con dinero para seguir" : `${esc(rjefe(d).n)} reparte la ronda ${sig}`, BLUE);
    rfull(FON, INK, `${rcabe(r ? `Ronda ${r.n}` : "Ronda anulada", r ? "Resultado" : "Se devolvieron las apuestas")}${rpill()}${r ? kresIn(g) : `<div class="turn">${T(BLUE, "side", { arms: "up" })}<h1 class="big">Ronda anulada</h1><p>Cada uno recuperó lo que apostó.</p></div>`}${mios}`, pie);
  },
  pokerFin(d) {
    const g = d.g, N = PK.nets(g).sort((a, b) => b.net - a.net), pay = PK.pays(N, RS.dir ? null : g.casa);
    rfull(FON, INK, `${rcabe("Las cuentas", `${g.n} ${g.n === 1 ? "ronda" : "rondas"}`)}${rpill()}<div class="turn" style="flex:none;padding-top:8px">${rcara(N[0].id, "yay", { arms: "up", hat: "mias" })}<h1 class="big" style="font-size:clamp(32px,9.500vw,48px)">${N[0].net > 0 ? `¡${N[0].id === d.yo ? "Ganaste" : `Ganó ${esc(N[0].name)}`}!` : "Quedaron a mano"}</h1></div>
      <h2 style="font-size:22px;margin:16px 0 10px">Quién le paga a quién</h2><ul class="list" style="margin-top:0">${pay.map(p => `<li><button style="cursor:default" tabindex="-1"><span>${p.from === d.yo ? "<b>Tú</b> le pagas" : `${esc(g.info[p.from].name)} ${p.to === d.yo ? "te paga" : "le paga"}`}${p.to === d.yo ? "" : ` a ${esc(g.info[p.to].name)}`}</span><b style="font-size:22px;white-space:nowrap">${soles(p.amt)}</b></button></li>`).join("") || "<li><button><span>Nadie debe nada.</span></button></li>"}</ul>
      <div class="rows lt" style="margin-top:16px">${N.map(x => `<div>${rcara(x.id, x.net < 0 ? "meh" : "side", { cls: "av" })}<div class="nm"><b>${esc(x.name)}</b><span>${x.won} de ${x.played} rondas ganadas</span></div><strong class="${x.net > 0 ? "pos" : x.net < 0 ? "neg" : ""}">${plus(x.net)}</strong></div>`).join("")}</div><p class="rav">Quedó guardado en el Historial de poker de este celular, para marcar los pagos.</p>`, rpie("Otra partida"));
  }
};
const vfoto = k => { const f = FOTOS[k]; return `<i class="im" style="background-image:url(hojas/${f.h}.webp);background-position:${f.i % 3 * 50}% ${(f.i / 3 | 0) * 50}%"></i>`; };
const rfila = (d, j, i) => `<div class="${j.id === d.yo ? "yo" : ""}"><b>${i + 1}</b>${rT(j, "side", { cls: "av" })}<span>${esc(j.n)}</span>${d.gan && d.gan[j.id] && !d.nul ? `<em>+${d.gan[j.id]}</em>` : ""}<strong>${j.p || 0}</strong></div>`;
const rpal = g => foto(g.w) || (g.c === "mias" ? T(INK, "side", { hat: "mias" }) : catFace(CATS.find(k => k.id === g.c) || CATS[0]));
function rshow(h, on) { // palabra secreta en una sala
  const d = RS.d, m = d && d.mia; h.classList.toggle("on", on); const old = $(".front", h); if (old) old.remove(); RS.hold = on;
  if (!on) { if (d && d.fase === "palabra") RS.vio = d.ronda; const b = $("#seen"); if (b) b.style.visibility = "visible"; if (RS.sucio) rdraw(); return; } if (!m) return;
  buzz(20); const e = document.createElement("div"); e.className = "front"; const chico = h.classList.contains("hold2"), im = m.im;
  e.innerHTML = chico ? `<b>${im ? "Eres impostor" : esc(m.w)}</b><span>${im ? m.pista ? `Pista: ${esc(m.pista)}` : "Disimula" : "Palabra secreta"}</span>` : `<div class="tile" style="--t:${m.bg}">${im ? T(lightBg(m.bg) || m.bg === "#FDBF1E" ? INK : SUN, "mask") : rpal(m)}</div><h1>${im ? "Eres impostor" : esc(m.w)}</h1><p>${im ? m.pista ? `Pista: ${esc(m.pista)}` : "Disimula y descubre la palabra" : "Esta es la palabra secreta"}</p>`; h.append(e);
}
// Lo que suena, vibra o se guarda cuando llega una novedad
const rcorte = (d, a) => !!(d.cierre && (!a.cierre || d.cierre.k > a.cierre.k)); // la partida acabó porque alguien se fue: no hay fiesta
function rcambio(d, a) {
  const f = d.fase !== (a && a.fase) || d.ronda !== (a && a.ronda); if (f && a && !["fin", "res"].includes(d.fase)) corta();
  if (d.juego === "probable") { if (d.t && d.fase === "voto") (S.qused = S.qused || {})[d.t] = 1; if (a && d.fase === "voto" && (f || d.n !== a.n)) { SND.n(); buzz(20); } if (f && d.fase === "res") { (d.hits.at(-1) || { ids: [] }).ids.length ? SND.chiste() : SND.grillos(); buzz([60, 40, 120]); } }
  if (d.juego === "impostor") { if (d.fase === "voto") d.v0 = `${d.ronda}-${d.jug.filter(j => j.fuera).length}-${(RS.nv = f ? (RS.nv || 0) + 1 : RS.nv || 0)}`; if (f && a) { if (d.fase === "charla") SND.go(); if (d.fase === "voto") { SND.tiempo(); buzz([200, 80, 300]); } if (d.fase === "sale" || d.fase === "adivina") { if (d.ult && d.ult.id) { SND.platillo(.7); SND.en(110, d.ult.era ? "tachan" : "drama"); } else SND.grillos(); buzz([90, 60, 200]); } } if (d.fase === "fin" && d.w) S.iused[d.w.w] = 1; const w = d.w || (d.mia && !d.mia.im ? d.mia : null), F = w && FOTOS[slug(w.w)]; if (F && !pre[F.h]) (pre[F.h] = new Image()).src = `hojas/${F.h}.webp`; }
  if (d.juego === "trivia") { if (d.img && FOTOS[d.img] && !pre[FOTOS[d.img].h]) (pre[FOTOS[d.img].h] = new Image()).src = `hojas/${FOTOS[d.img].h}.webp`; if (d.t) (S.vused = S.vused || {})[d.t] = 1; if (f && a) { if (d.fase === "previa" || d.fase === "pregunta") SND.n(); if (d.fase === "respuesta") { d.yoR && d.yoR.ok ? SND.ok() : SND.bad(); buzz(d.yoR && d.yoR.ok ? 40 : [100, 50, 100]); } } }
  if (d.juego === "poker" && d.g) {
    const R = d.g.round, B = a && a.g && a.g.round; if (R && (!B || B.n !== R.n)) { RS.cartas = false; if (a) SND.reparte(); } if (R && B && B.n === R.n && d.mesa.length > a.mesa.length) { RS.flip = a.mesa.length; SND.desliza(); buzz(15); }
    if (R && R.turn === d.yo && !d.pausa && (!B || B.turn !== d.yo || B.street !== R.street || B.n !== R.n)) { setTimeout(() => SND.turno(), 250); buzz([60, 60, 60]); } if (sheet.dataset.k && /^(kraise|rallin)$/.test(sheet.dataset.k) && !(R && R.turn === d.yo)) shutSheet();
    if (f && d.fase === "res" && a && d.g.res) { SND.caja(); gana(.6); } if (d.fase === "fin") rguarda(d);
  }
  if (d.juego === "burra" && d.b) { RS.unue2 = d.b.ev && (!a || !a.b || !a.b.ev || a.b.ev.n !== d.b.ev.n) ? 1 : 0; if (a && !d.pausa) usonido({ ...d.b, yo: d.yo }, a.b && a.b.ev ? a.b.ev.n : d.b.ev ? -1 : null); if (f && a && d.fase === "fin" && d.b.burra != null) uburla(d.b.burra === d.yo); }
  if (RJ[d.juego].mo) TJ.cambio(d, a); else if (f && a && d.fase === "fin" && d.juego !== "burra" && !rcorte(d, a)) gana(); if (f || !a || a.n !== d.n && d.juego === "probable" || a.i !== d.i) RS.voto = null;
}
// Las cuentas de una sala de poker quedan en el historial de cada celular
function rguarda(d) {
  const g = d.g, key = `r${d.sala}${Date.parse(g.at)}`; if (!g.n || K.past.some(m => m.key === key)) return; const now = Date.now(), ids = {}, us = new Set(); for (const i of g.seating) { const n = g.info[i].name, l = S.players.find(p => p.name.toLowerCase() === n.toLowerCase()); let q = l ? l.id : "r_" + (slug(n) || i); if (us.has(q)) q = "r_" + i; us.add(q); ids[i] = q; } const id = i => i == null ? null : ids[i];
  const m = { key, at: g.at, upd: now, n: g.n, casa: id(g.casa), pozo: g.pozo, sb: g.sb, direct: !g.casa, paid: {}, nets: PK.nets(g).map(x => ({ ...x, id: id(x.id), c: P(x.id).c })) }; K.past.push(m); kxp(); save(); push(m);
}
// Alguien se fue: se avisa a todos y votan si siguen. El empate termina la partida
const rnq = q => ly(q.map(x => esc(x.n))), rmot = q => { const s = q.filter(x => x.m === "salio"), a = q.filter(x => x.m === "ausente"), v = (l, u, p) => l.length > 1 ? p : u; return [s.length ? `${rnq(s)} ${v(s, "salió", "salieron")} de la sala` : "", a.length ? `${rnq(a)} ${v(a, "perdió", "perdieron")} la conexión` : ""].filter(Boolean).join(" y "); };
function rconsulta(d) {
  const c = d.consulta, m = RS.sig2 && RS.sig2.k === rck(d) ? RS.sig2.v : c.mio, a = c.q.every(x => x.m === "ausente"), n = d.jug.filter(j => j.on).length;
  rfull(ORANGE, INK, `${rcabe("Votación", RJ[d.juego].n)}${rpill()}<div style="margin-top:10px">${rbarra(1)}</div><div class="turn"><div class="qcul ${rfresco() ? "pop" : ""}">${c.q.slice(0, 3).map(x => T(AV[x.c % AV.length], a ? "meh" : "wink", { arms: a ? "" : "wave" })).join("")}</div><h1 class="big" style="font-size:clamp(30px,8.800vw,46px)">${rmot(c.q)}</h1><p class="te">¿Siguen jugando?</p><p>${a ? "Su lugar se guarda por si vuelve. " : ""}Si hay empate, la partida termina.</p>${d.adm === d.yo && RS.nuevoAdm ? `<p class="rav">Ahora administras tú</p>` : ""}</div>`,
    `<div class="row"><button class="btn ok" data-a="rsig" data-v="1" aria-pressed="${m === true}">Sí, seguir</button><button class="btn" data-a="rsig" data-v="0" aria-pressed="${m === false}">No, terminar</button></div><p class="rav">${m == null ? `Votaron ${c.n} de ${n}` : `Votaste ${m ? "sí" : "no"}. Votaron ${c.n} de ${n}`}</p>`, "rcon");
}
const rck = d => d.consulta ? d.ronda + d.consulta.q.map(x => x.id).join() : "";
function resperan(d) { const f = d.faltan; rfull(RJ[d.juego].bg, RJ[d.juego].fg || "#fff", `${rcabe("Esperando", RJ[d.juego].n)}${rpill()}<div style="margin-top:10px">${rbarra(!!RJ[d.juego].fg)}</div><div class="turn"><div class="qcul">${f.q.slice(0, 3).map(x => T(AV[x.c % AV.length], "meh")).join("")}</div><h1 class="big" style="font-size:clamp(30px,8.800vw,46px)">${rmot(f.q)}</h1><p class="te">Sin ${f.q.length > 1 ? "ellos" : esc(f.q[0].n)} no llegan al mínimo de ${d.min}</p><p>Si vuelve a tiempo, la partida sigue donde quedó.</p></div>`, rjefa() ? `<button class="btn white" data-a="rnoesp">No esperar más</button>` : respera("Dándole tiempo para volver")); }
SH.rcierre = () => { const c = RS.d.cierre, v = c.m === "votos", pk = RS.d.juego === "poker" && RS.d.fase === "fin"; open("rcierre", v ? "La partida terminó" : "Hay que terminar la partida", `<div style="display:grid;place-items:center;margin:4px 0 10px">${T(v ? ORANGE : BLUE, "meh", { cls: "ask" })}</div><p style="text-align:center"><b>${rmot(c.q)}.</b></p><p style="text-align:center;margin:8px 0 20px">${v ? c.si + c.no === 0 ? "Nadie votó a tiempo, y el empate cuenta como no." : c.si === c.no ? `Quedaron ${c.si} a ${c.no}, y el empate cuenta como no.` : `Votaron terminar: ${c.no} contra ${c.si}.` : `Lamentablemente, se necesitan al menos ${c.min} jugadores para seguir.`}${RS.nuevoAdm ? " Ahora administras tú la sala." : ""}${pk ? " Si había una ronda a medias, sus apuestas se devolvieron." : ""}</p><button class="btn ink" data-a="close">Entendido</button>`); };
function rpausa(d) { const on = d.jug.filter(j => j.on).length; rfull(RJ[d.juego].bg, RJ[d.juego].fg || "#fff", `${rcabe("En pausa", RJ[d.juego].n)}${rpill()}<div class="turn">${T(SUN, "wink", { arms: "wave" })}<h1 class="big">En pausa</h1><p>Están ${on} de ${d.jug.length}. La partida sigue donde la dejaron.</p></div><div class="rpl" style="flex:none">${d.jug.map(j => `<span class="${j.on ? "" : "off"}">${rT(j, j.on ? "side" : "meh", { cls: "av" })}${esc(j.n)}</span>`).join("")}</div>`, rjefa() ? `<button class="btn sun" data-a="rpause">Seguir</button>` : respera(`${esc(rjefe(d).n)} la reanuda`)); }
SCR.runir = function () { theme(FON); app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>Unirme a una sala</h1></div><p style="margin-top:14px">Quien creó la sala tiene un código de 4 letras y un QR. Sirven para cualquier juego.</p>${rforma()}${rcodigo()}${rvolv()}</div>`; };
SH.rlog = () => { const L = RS.d.log || []; open("rlog", "Mis respuestas", `<div class="vlg">${L.map(l => `<div><i class="${l.ok ? "si" : l.v == null ? "" : "no"}">${I(l.ok ? IC.ok : IC.x, 20)}</i><p>${esc(l.t)}<b>${esc(l.a)}</b>${l.ok ? "" : `<span>${l.v == null ? "Sin responder" : `Marcaste ${esc(l.v)}`}</span>`}</p></div>`).join("")}</div><button class="btn ink" data-a="close">Cerrar</button>`); };
const rnomb = () => { const e = $("#rnm"); if (e) rme().n = e.value.trim(); };
Object.assign(A, {
  rqr: () => { if (!rurl()) return toast(SINSALA); rnomb(); save(); wake(); rqabre(); },
  modo: (v, b) => { rnomb(); S.set.modos[b.dataset.k] = v; if (v === "sala") rwake(); keep(); }, runir: () => { rwake(); go("runir"); },
  rsig: v => { RS.sig2 = { k: rck(RS.d), v: v === "1" }; buzz(25); ract("seguimos", v === "1"); keep(); }, rnoesp: () => ract("noespero"),
  rac: v => { const d = RS.d; if (v === "otra" && PK.active(d.g).filter(i => d.g.info[i].stack > 0).length < 3) return toast("Pidan a alguien que sume dinero o vuelva a jugar"); shutSheet(); ract(v); },
  rvoto: v => { const d = RS.d; RS.voto = { n: d.juego === "impostor" ? d.v0 : d.n, x: v }; buzz(20); ract("voto", v); keep(); },
  rlisto: () => { const d = RS.d, yo = d.jug.find(j => j.id === d.yo); ract("listo", d.fase === "charla" || d.fase === "sale" ? !yo.ya : true); },
  rresp: v => { const d = RS.d; if (RS.voto || d.mio != null) return; RS.voto = { n: d.i + "p" + d.ronda, x: +v }; wake(); buzz(25); SND.tick(); ract("resp", { i: d.i, k: +v }); keep(); }, rlog: () => SH.rlog(),
  rcartas: () => { RS.cartas = !RS.cartas; keep(); SND.carta(.8); [1, 2].forEach(i => { const s = `.pcs2>*:nth-child(${i})`, c = i * 60 - 60; AN.mueve(s, [{ rotate: "y 90deg" }, { rotate: "y 0deg" }], { d: 200, at: c, libre: 1 }); }); }, rap: v => { const R = RS.d.g.round; shutSheet(); v === "fold" ? SND.skip() : SND.ficha(); buzz(25); ract("apostar", { n: R.n, s: R.street, k: v }); },
  rallin: () => open("rallin", "¿All-in?", `<p>Apuestas todo lo que tienes: <b>${soles(RS.d.g.info[RS.d.yo].stack)}</b>.</p><div style="display:grid;gap:16px;margin-top:18px"><button class="btn" data-a="rap" data-v="allin">Sí, all-in</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">No, volver</button></div>`),
  rsumar: () => { const g = RS.d.g; open("rsumar", `¿Sumar ${soles(g.pozo)}?`, `<p>Entra dinero tuyo a la partida. Se toma en cuenta al sacar las cuentas.</p><div style="display:grid;gap:16px;margin-top:18px"><button class="btn sun" data-a="rsumar2">Sí, sumar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">No, volver</button></div>`); }, rsumar2: () => { shutSheet(); ract("sumar"); },
  rdesc: () => ract("descanso", !RS.d.g.info[RS.d.yo].retired), rmasr: v => ract("mas", v === "1"), rmov: (v, b) => ract("mover", { id: v, d: +b.dataset.d }),
  rfin: () => open("rfin", "¿Terminar la partida?", `<p>${RS.d.juego === "poker" ? "Se cancela sin cuentas, porque aún no termina ninguna ronda." : "La sala sigue abierta para jugar otra."}</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="rac" data-v="terminar">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Seguir jugando</button></div>`)
});
document.addEventListener("submit", e => { if (e.target.dataset.f !== "radiv") return; const v = $("#rgu").value.trim(); if (!v) return toast("Escribe una palabra"); ract("adivinar", v); });
document.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.rn; if (!k) return; const v = kval(e.target.value, 0), j = rj(); if (!v) return; const c = rcmod(j, S.scr === "rroom" ? RS.d.cfg : rcget(j), k, JSON.stringify(v)); rcput(j, c); if (S.scr === "rroom") { RS.d.cfg = c; ract("ajustes", c); } setTimeout(keep); });
document.addEventListener("submit", e => { if (e.target.dataset.f !== "rcod") return; rentrar($("#rcod").value.toUpperCase()); });
function rentrar(c) { if (c.length < 4) return toast("El código tiene 4 letras"); if (!rlisto()) return; RS.pre = ""; const o = S.rm && S.rm.sala === c ? S.rm : null; S.rm = o; RS.desde = S.scr; RS.j = null; rcon(o ? { t: "entrar", sala: c, id: o.id, tok: o.tok, k: o.k, n: rme().n, c: rme().c } : { t: "entrar", sala: c, n: rme().n, c: rme().c }); go("rroom"); }
document.addEventListener("input", e => { if (e.target.id === "rcod") RS.pre = e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ""); });
// En una computadora no se abre: se invita a seguir en el celular (pc.js). En localhost se puede probar con ?pc
const PCOK = () => { try { return sessionStorage.getItem("tt.pc") === "1"; } catch { return false; } }, enPC = !window.TTPC.apto() && !S.pcok && !PCOK() && (location.hostname !== "localhost" || window.TTPC.prueba);
const INV = (new URLSearchParams(location.search).get("sala") || "").toUpperCase(); // link de invitación
if (/^[A-Z]{4}$/.test(INV)) { try { history.replaceState(null, "", location.pathname); } catch {} rwake(); S.set.nrol = "sala"; if (S.rm && S.rm.sala === INV) S.scr = "rroom"; else { S.scr = "runir"; if (!enPC) llenacod(); } }
function llenacod() { setTimeout(() => { const e = $("#rcod"); if (e && /^[A-Z]{4}$/.test(INV)) { e.value = INV; toast(rme().n ? "Toca Entrar para unirte a la sala" : "Dinos quién eres y toca Entrar", 1); (rme().n ? $("[data-f=rcod]") : $("#rnm")).scrollIntoView({ block: "center" }); } }, 60); }
if (S.scr === "rroom" && !enPC) { if (S.rm && rurl()) { RS.t0 = Date.now(); rcon(); } else S.scr = "home"; }

/* ================= LA BURRA ================= */
HAT.burra = `<g stroke-linejoin="round"><path d="M30 36Q8 14 20-22Q40-12 46 30z" fill="#8C6A52"/><path d="M31 28Q20 10 24-10Q35 0 39 27z" fill="#F7A8C4"/><path d="M90 36Q112 14 100-22Q80-12 74 30z" fill="#8C6A52"/><path d="M89 28Q100 10 96-10Q85 0 81 27z" fill="#F7A8C4"/><path d="M48 34Q50 8 60 6T72 34z" fill="#4A3527"/></g>`;
FACE.burra = () => `<circle cx="36" cy="52" r="10.500" fill="#fff"/><circle cx="84" cy="52" r="10.500" fill="#fff"/><circle cx="39" cy="53" r="5.500" fill="#141A40"/><circle cx="81" cy="53" r="5.500" fill="#141A40"/><rect x="31" y="66" width="58" height="34" rx="17" fill="#E9D3BF"/><circle cx="49" cy="78" r="4" fill="#6B4A36"/><circle cx="71" cy="78" r="4" fill="#6B4A36"/><path d="M48 89Q60 96 72 89" fill="none" stroke="#6B4A36" stroke-width="4.500" stroke-linecap="round"/>`;
// la misma burra con la boca apretada (hii) y abierta (haa)
FACE.burrai = () => `<path d="M26 47q10-9 20-1M74 46q10-8 20 1" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="31" y="60" width="58" height="42" rx="18" fill="#E9D3BF"/><circle cx="50" cy="69" r="4" fill="#6B4A36"/><circle cx="70" cy="69" r="4" fill="#6B4A36"/><rect x="42" y="79" width="36" height="15" rx="6" fill="#fff" stroke="#6B4A36" stroke-width="3"/><path d="M51 80v13M60 80v13M69 80v13M43 86.500h34" stroke="#6B4A36" stroke-width="2"/>`;
FACE.burraa = () => `<circle cx="36" cy="46" r="11.500" fill="#fff"/><circle cx="84" cy="46" r="11.500" fill="#fff"/><circle cx="38" cy="42" r="5" fill="#141A40"/><circle cx="82" cy="42" r="5" fill="#141A40"/><rect x="27" y="57" width="66" height="66" rx="24" fill="#E9D3BF"/><circle cx="50" cy="66" r="4" fill="#6B4A36"/><circle cx="70" cy="66" r="4" fill="#6B4A36"/><path d="M38 78q22-9 44 0 2 34-22 36-24-2-22-36z" fill="#7A1F2B"/><path d="M46 104q14-14 28 0-6 9-14 9t-14-9z" fill="#F58A9B"/><path d="M42 77.500q18-6 36 0v8q-18-5-36 0z" fill="#fff"/><path d="M51 76v8M60 75v8M69 76v8" stroke="#D9C6B4" stroke-width="2"/>`;
const CAFE = "#8C6A52", UBG = "#5B3A8C", BURRA = (o = {}) => T(CAFE, "burra", { hat: "burra", ...o });
// El burrito: tres dibujos encimados y la boca va con el sonido
const BK = () => `<div class="bk">${BURRA()}${T(CAFE, "burrai", { hat: "burra" })}${T(CAFE, "burraa", { hat: "burra" })}</div>`, rebuzna = (raiz, n = 8, at = 0) => { if (!AN.si()) return; SND.BURRITO.slice(0, n).forEach(([t, d, a], i) => { const w = at + t * 1000; AN.luego(w, () => { const b = raiz().querySelector(".bk"); if (!b) return; b.dataset.b = a ? "a" : "i"; b.dataset.i = i; b.animate(a ? [{ rotate: "0deg", scale: "1 1" }, { rotate: "7deg", scale: "1.05 1.09", offset: .2 }, { rotate: "4deg", scale: "1.04 1.06", translate: "2px 0", offset: .4 }, { rotate: "7deg", scale: "1.05 1.08", translate: "-2px 0", offset: .6 }, { rotate: "0deg", scale: "1 1" }] : [{ rotate: "0deg" }, { rotate: "-9deg", scale: "1.04 .94" }], { duration: d * 1000 }); const r = b.getBoundingClientRect(); AN.sello({ left: r.left + r.width * (a ? .92 : .08), top: r.top + r.height * (a ? .16 : .06) - i % 3 * 12, width: 10, height: 10 }, a ? "¡HAAA!" : "¡HIII!", { w: 110, h: 40, d: 520, g: a ? 10 : -12, cls: "hi " + (a ? "ha" : "") }); }); AN.luego(w + d * 1000, () => { const b = raiz().querySelector(".bk"); if (b && b.dataset.i === String(i)) delete b.dataset.b; }); }); };
const burrito = () => { SND.burra(4); buzz([200, 60, 320, 120, 200, 60, 320, 120, 180, 60, 500]); AN.capa.querySelectorAll(".eb").forEach(e => e.remove()); AN.escena(BK(), 4000, "eb", 1); rebuzna(() => AN.capa); };
const UBOT = [["Pepa", 1], ["Toño", 2], ["Chela", 3], ["Beto", 4], ["Mechita", 5]]; // compañeros de mesa cuando se juega contra la app
const uxp = () => { UBOT.forEach(([n, c], i) => XP["u" + i] = { name: n, c: (c + 1) % AV.length }); XP.uyo = { name: "Tú", c: 0 }; }; uxp();
const UP = { h: "corazones", s: "espadas", d: "diamantes", c: "tréboles" }, UN = { A: "as", J: "jota", Q: "reina", K: "rey" };
const unom = c => c === "As" ? "La Burra" : `${/^[JQ]/.test(c) ? "la" : "el"} ${UN[c.slice(0, -1)] || c.slice(0, -1)} de ${UP[c.slice(-1)]}`, uaz = n => BJ.pick(n);
const usvg = (s, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path fill="${s === "h" || s === "d" ? RED : "#141A40"}" d="${SUIT[s]}"/></svg>`;
const ucard = (c, cls = "") => c === "As" ? `<span class="pc uas ${cls}"><b>A</b>${usvg("s")}<i>${BURRA()}</i></span>` : big(c, cls);
PANT.burra = "uset";
RJ.burra = { n: "La Burra", min: 2, bg: UBG, hat: "burra", ayuda: "uhow", conf: (c, a) => ropt(a, "Tiempo para cada jugada", "t", c.t, [[0, "Libre"], [20, "20 s"], [40, "40 s"]]), res: c => c.t ? `${c.t} s para cada jugada` : "Sin límite de tiempo", falta: () => "", mazo: () => null,
  nota: (j, d) => d.fase === "espera" || d.fase === "fin" ? j.p ? `${j.p} ${j.p === 1 ? "burra" : "burras"}` : "" : j.k == null ? "mira esta ronda" : j.k ? `${j.k} ${j.k === 1 ? "carta" : "cartas"}` : "ya se salvó" };

// La mesa: la misma en sala, contra la app y pasando el celular. v es lo que puede ver quien tiene este celular
function uevento(v) {
  const e = v.ev; if (!e) return ""; const yo = e.id === v.yo, q = i => i === v.yo ? "Tú" : esc(P(i).name), a = i => i === v.yo ? "ti" : esc(P(i).name), t = [];
  if (e.k === "pone") t.push(`${q(e.id)} ${yo ? "pusiste" : "puso"} ${unom(e.c)}`); if (e.k === "sale") t.push(`${esc(P(e.id).name)} salió y se repartieron sus cartas`);
  if (e.k === "roba") t.push(e.ok ? `¡${yo ? "Acertaste" : `${q(e.id)} acertó`}! Era ${unom(e.c)}` : e.c ? yo ? `Le robaste ${unom(e.c)} a ${a(e.de)} y no era` : `${q(e.id)} te robó ${unom(e.c)} y no era` : e.de === v.yo ? `${q(e.id)} te robó una y falló` : `${q(e.id)} le robó una a ${a(e.de)} y falló`);
  if (e.comp) t.push("¡Escalera completa!"); if (e.ab) t.push(`${q(e.ab.id)} ${e.ab.id === v.yo ? "empiezas" : "empieza"} con ${unom(e.ab.c)}`);
  if (e.sal) t.push(e.sal.map(i => i === v.yo ? "¡Te salvaste!" : `¡${esc(P(i).name)} se salvó!`).join(" ")); return t.join(". ").replace(/!\./g, "!");
}
function umesaIn(v) {
  const mi = v.turno === v.yo && v.burra == null, E = v.esc, L = v.orden, k = L.indexOf(v.yo), otros = k < 0 ? L : [...L.slice(k + 1), ...L.slice(0, k)], nue = RS.unue, e = v.ev, M = v.mano || [], n = M.length;
  const casillas = E ? BU.R.map((r, i) => { const c = r + E.s, en = i >= E.lo && i <= E.hi, sg = i === E.hi + 1; return c === "As" ? `<i class="ub" aria-label="La Burra no entra">${BURRA()}</i>` : en ? big(c) : `<i class="${sg ? "sg" : ""}">${r}</i>`; }).join("") : "";
  const mesa = `<div class="felt uf"><div class="uh"><b>${E ? `Escalera de ${UP[E.s]}` : "Escaleras completas"}</b><span>${BU.S.map(s => `<i class="${v.hechos.includes(s) ? "ok" : E && E.s === s ? "va" : ""}">${usvg(s, 19)}</i>`).join("")}</span></div>${E ? `<div class="ue">${casillas}</div>` : ""}</div>`;
  const gente = `<div class="ksl us">${otros.map(i => { const c = v.cu[i], s = v.sal.indexOf(i) + 1, off = v.off && v.off.includes(i); return `<div data-q="${i}" class="${s ? "out" : ""} ${i === v.turno ? "now" : ""}">${rcara(i, s ? "yay" : "side", { cls: "av" })}<div><b>${esc(P(i).name)}</b><span>${s ? "Se salvó" : `${c} ${c === 1 ? "carta" : "cartas"}`}${off ? ", ausente" : ""}</span></div></div>`; }).join("")}</div>`;
  const cartas = `<div class="um ${n > 14 ? "mu" : ""}">${BU.S.map(s => { const l = M.filter(c => BU.palo(c) === s); return l.length ? `<div>${l.map(c => `<button data-a="upone" data-v="${c}" data-fl="${c}" class="${v.puede.includes(c) ? "si" : ""}" aria-label="${unom(c)}">${ucard(c)}</button>`).join("")}</div>` : ""; }).join("")}</div>`;
  let panel; if (v.mano == null) panel = `<p class="say">Miras esta ronda. Juegas en la próxima.</p>`; else if (!n) panel = `<div class="usal">${rcara(v.yo, "yay", { arms: "up" })}<div><b>¡Te salvaste!</b><span>${v.sal.indexOf(v.yo) + 1 === 1 ? "Saliste primero." : `Saliste en el puesto ${v.sal.indexOf(v.yo) + 1}.`} Mira quién se queda con La Burra.</span></div></div>`;
  else if (mi && !v.puede.length) { const q = v.cu[v.de]; panel = `<p class="ut"><b>No tienes ${unom(BU.R[E.hi + 1] + E.s)}</b><span>Róbale una a ${esc(P(v.de).name)}. Si aciertas, sigues</span></p><div class="ur" style="--n:${q}">${Array.from({ length: q }, (_, i) => `<button data-a="uroba" data-v="${i}" data-fl="r:${i}" aria-label="Robar carta ${i + 1}"><i class="dorso">${rcara(v.de, "side")}</i></button>`).join("")}</div><p class="uy">Tus cartas</p>${cartas}`; }
  else panel = `<p class="ut"><b>${mi ? `¡Baja ${unom(v.puede[0])}!` : `Le toca a ${esc(P(v.turno).name)}`}</b><span>${mi ? "Es la que sigue. Tócala" : `Tienes ${n} ${n === 1 ? "carta" : "cartas"}`}</span></p>${cartas}`;
  return `${mesa}<p class="uev ${nue ? "pop" : ""}" role="status">${uevento(v)}</p>${gente}<div class="kpanel up">${v.lim ? rbarra(1) : ""}${panel}</div>`;
}
const uburla = mia => { SND.burra(2); buzz([300, 100, 300]); mia ? setTimeout(() => SND.pierde(), 1800) : setTimeout(() => gana(.8), 1700); }; // rebuzno, y fiesta para quienes se salvaron
const UT = { pone: 360, mia: 300, roba: 560, acierta: 620 }, E0 = (ms, k, ...a) => AN.si() ? SND.en(ms, k, ...a) : SND[k](...a); // cuánto tarda cada carta en llegar: el sonido cae junto con ella
function usonido(v, a) { // a: número del suceso anterior
  const e = v.ev; if (!e || e.n === a) return; const yo = i => i === v.yo, si = AN.si(); let fin = 300;
  if (e.ok) { yo(e.de) ? SND.arrebata() : SND.desliza(); E0(UT.acierta - 30, "baja"); E0(UT.acierta + 60, "ok"); buzz(30); fin = UT.acierta; } else if (e.k === "pone") { SND.vuelo(); const d = yo(e.id) ? UT.mia : UT.pone; E0(d - 30, "baja"); buzz(15); fin = d; } else if (e.k === "abre") { SND.mazo(v.mano ? v.mano.length : 10, .045); buzz(15); fin = 900; }
  else if (e.k === "roba") { fin = UT.roba; yo(e.de) ? SND.arrebata() : SND.desliza(); E0(UT.roba - 40, "carta"); if (e.c === "As" && yo(e.id)) setTimeout(() => { burrito(); toast("¡Te llegó La Burra!", 1); }, si ? UT.roba + 60 : 200); else if (e.c === "As" && yo(e.de)) { E0(UT.roba, "tachan"); setTimeout(() => toast("¡Se llevaron La Burra!", 1), si ? 500 : 0); } else buzz(yo(e.de) ? [40, 40, 40] : 15); }
  if (e.comp) E0(fin + 80, "corona"); if ((e.sal || []).some(yo) && v.burra !== v.yo) setTimeout(() => gana(.6), si ? fin : 0); else if (e.sal && v.burra == null) E0(fin + 60, "corcho");
  if (v.turno === v.yo && v.burra == null && (e.id !== v.yo || e.ab)) setTimeout(() => { SND.turno(); buzz(40); }, si ? fin + 160 : 300);
}
// Lo que se ve volar en cada jugada. v es lo que puede ver este celular
function uanima(v) {
  const e = v.ev; if (!e || !AN.si()) return; const yo = i => i === v.yo, q = i => AN.rect(`[data-q="${i}"] .av`), cas = c => `.ue>*:nth-child(${BU.num(c) + 1})`, carta = c => `[data-fl="${c}"]`, F = (i, w = 34) => mini(q(i), w, w * 1.4), me = AN.rect(".um"), rev = i => `<span class="dorso">${rcara(i, "side")}</span>`; let fin = 0;
  const baja = (id, c, o = {}) => { const s = cas(c), a = AN.rect(s), de = o.de || (yo(id) ? AN.era(c) : F(id)); if (a && de) AN.vuela({ h: ucard(c), de, a, giro: yo(id) ? 10 : -24, oculta: s, volteo: yo(id) || o.vista ? null : DORSO, ...o, de }); };
  if (e.k === "abre") { const M = [...app.querySelectorAll(".um [data-fl]")], p = Math.min(46, 780 / Math.max(1, M.length)), c0 = mini(AN.rect(".uf"), 40, 56); M.forEach((b, i) => AN.vuela({ h: b.innerHTML, volteo: DORSO, de: c0, a: b.getBoundingClientRect(), at: i * p, d: 300, giro: -60, oculta: carta(b.dataset.fl), pesa: 0, espera: 1 })); v.orden.filter(i => !yo(i)).forEach((i, k) => [0, 1, 2, 3].forEach(z => q(i) && AN.vuela({ h: DORSO, de: c0, a: F(i, 26), at: z * 170 + k * 40, d: 300, giro: 180, meng: 1 }))); if (e.ab) baja(e.ab.id, e.ab.c, { at: M.length * p + 160, d: 380, de: yo(e.ab.id) ? me && mini(me, 48, 66) : F(e.ab.id) }); return; }
  if (e.k === "pone") { fin = yo(e.id) ? UT.mia : UT.pone; if (!e.comp) baja(e.id, e.c, { d: fin }); }
  if (e.k === "roba") {
    const u = RS.uro; RS.uro = null; const abanico = yo(e.id) && (AN.era("r:" + u) || AN.era("r:0")), suya = yo(e.de) && AN.era(e.c), de = suya || abanico || F(e.de);
    if (e.ok) { fin = UT.acierta; if (!e.comp && de) baja(e.id, e.c, { de, d: fin, alto: 70, vista: !!suya, giro: 30, volteo: suya ? null : rev(e.de) }); }
    else { fin = UT.roba; const a = yo(e.id) ? AN.rect(carta(e.c)) : F(e.id, 30); if (de && a) AN.vuela({ h: yo(e.id) || suya ? ucard(e.c) : DORSO, volteo: yo(e.id) ? rev(e.de) : null, de, a, d: fin, alto: 60, giro: suya ? 0 : -14, llega: yo(e.id) ? 0 : 20, meng: !yo(e.id), oculta: yo(e.id) ? carta(e.c) : null }); if (!yo(e.id) && !yo(e.de)) AN.tiembla(`[data-q="${e.de}"] .av`, 0, 4); if (yo(e.de)) AN.mueve(".kpanel .um", [{ translate: "0 0" }, { translate: "0 9px", rotate: "-1deg" }, { translate: "0 0" }], { d: 260, libre: 1 }); }
  }
  if (e.k !== "sale") AN.acomoda(0, [e.c]);
  if (e.comp) { const o = AN.rect(`.uh i:nth-child(${BU.S.indexOf(e.comp) + 1})`), de = yo(e.id) && AN.era(e.c) || F(e.id); if (o && de) AN.vuela({ h: ucard(e.c), de, a: mini(o, 26, 36), d: fin, giro: 20, meng: 1 }); AN.chispas(o, [SUN, MINT, "#fff", RED], { at: fin, n: 16, r: 60 }); AN.late(`.uh i:nth-child(${BU.S.indexOf(e.comp) + 1})`, fin, 1.6, 460); if (e.ab) baja(e.ab.id, e.ab.c, { at: fin + 240, d: 380, de: yo(e.ab.id) ? AN.era(e.ab.c) || me && mini(me, 48, 66) : F(e.ab.id) }); }
  (e.sal || []).forEach(i => { const s = `[data-q="${i}"]`; if (yo(i)) return; AN.brinca(s + " .av", fin, 20, 520); AN.chispas(q(i), [SUN, MINT, "#fff"], { at: fin + 180, n: 14, r: 46 }); });
}
const ufinIn = (id, sal, yo) => `<div class="turn" style="flex:none;padding:6px 0 0"><div class="uburra pop">${`<div class="bk">${["burra", "burrai", "burraa"].map(f => rcara(id, f, { hat: "burra" })).join("")}</div>`}<span class="pc uas"><b>A</b>${usvg("s", 26)}<i>${BURRA()}</i></span></div><h1 class="big" style="font-size:clamp(34px,10vw,52px)">${id === yo ? "¡Te quedaste con La Burra!" : `¡${esc(P(id).name)} es La Burra!`}</h1><p class="te">Todos los demás se salvaron</p></div>`;
const utabla = (sal, id, pts) => `<div class="rows lt" style="margin-top:16px">${[...sal, id].map((i, k) => `<div><strong style="width:1.3em;text-align:center">${i === id ? "" : k + 1}</strong>${rcara(i, i === id ? "meh" : k ? "side" : "yay", { cls: "av" })}<div class="nm"><b>${esc(P(i).name)}</b><span>${i === id ? "Se quedó con La Burra" : k ? "Se salvó" : "Se salvó primero"}</span></div><strong style="color:var(--ink);font-size:17px">${pts[i] || 0} ${pts[i] === 1 ? "burra" : "burras"}</strong></div>`).join("")}</div>`;

// ---- en un solo celular
const uapp = () => S.set.umodo !== "pasa", ug = () => S.ug;
let ubt; const upara = () => clearTimeout(ubt), uespera = (f, ms) => { ubt = setTimeout(function q() { const w = AN.queda(); if (w > 30) return ubt = setTimeout(q, w + 60); f(); }, ms); };
const uvista = (id = uapp2() ? "uyo" : ug().ve) => ({ ...BU.ver(ug().g, id), yo: id }), uapp2 = () => ug() && ug().app;
function uluego() { // tras cada jugada: turno de la app, pasar el celular o final
  const u = ug(); upara(); if (!u) return; if (u.g.burra !== null) { save(); uespera(() => { if (ug() !== u || u.fin) return; u.fin = 1; const p = S.upts = S.upts || {}, k = u.app ? "a" : "p"; p[k] = p[k] || {}; p[k][u.g.burra] = (p[k][u.g.burra] || 0) + 1; go("ufin"); uburla(u.app && u.g.burra === "uyo"); }, 1500); return; }
  if (!u.app) { if (u.g.turno !== u.ve) uespera(() => { if (ug() === u && S.scr === "umesa") go("upasa"); }, 1700 + (u.g.ev && u.g.ev.c === "As" && u.g.ev.id === u.ve && AN.si() ? 3000 : 0)); return; } if (u.g.turno === "uyo") return;
  const listo = u.g.man.uyo && !u.g.man.uyo.length; uespera(() => { if (ug() !== u || S.scr !== "umesa") return; const n = u.g.ev && u.g.ev.n; BU.solo(u.g, u.g.turno, uaz); RS.unue = 1; usonido(uvista(), n); save(); keep(); RS.unue = 0; uluego(); }, listo ? 520 : 1250);
}
function ujugada(f) { const u = ug(), n = u.g.ev && u.g.ev.n, e = f(u.g, u.app ? "uyo" : u.ve); if (e) return e === "noturno" ? toast("Todavía no te toca") : e === "tienes" ? toast("Tienes una carta que entra") : toast("Esa no entra en la escalera"); RS.unue = 1; usonido(uvista(), n); save(); keep(); RS.unue = 0; uluego(); }
Object.assign(SCR, {
  uset() {
    const s = S.set, ap = uapp(), n = here().length, f = Math.max(0, 2 - n);
    app.innerHTML = `<div class="scr"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>La Burra</h1></div>${helpBtn("uhow")}${modoSeg("burra", ap ? "Juegas contra la app." : "El celular pasa de mano en mano.")}
      ${enSala("burra") ? rpanel("burra", "burra", `<section class="sec opts">${RJ.burra.conf(rcget("burra"), "rcs0")}</section>`) : `<section class="sec opts"><div><span class="lb">Se juega</span><div class="seg"><button data-a="set" data-k="umodo" data-v='"app"' aria-pressed="${ap}">Contra la app</button><button data-a="set" data-k="umodo" data-v='"pasa"' aria-pressed="${!ap}">Entre nosotros</button></div></div>
        ${ap ? `<div><span class="lb">Rivales</span>${seg("uriv", [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]])}</div>` : `<p>${f ? "Marca al menos 2 jugadores en el inicio." : `Juegan ${n}: ${ly(here().map(p => esc(p.name)))}.`}${n > 4 ? " Son muchos para pasarse el celular. En una sala es más rápido." : ""}</p>`}</section><div class="foot"><button class="btn" data-a="ustart">${!ap && f ? `Falta${f > 1 ? "n" : ""} ${f} ${f > 1 ? "jugadores" : "jugador"}: agregar` : "Repartir"}</button></div>`}</div>`;
  },
  upasa() {
    const g = ug().g, id = g.turno, bg = AV[P(id).c % AV.length], fg = lightBg(bg) ? INK : "#fff", v = { ...BU.ver(g, null), yo: null }; theme(bg); stayOn(true);
    app.innerHTML = `<div class="full" style="--bg:${bg};--fg:${fg}"><div class="top"><button class="ico dk" data-a="uquit" aria-label="Salir">${I(IC.x)}</button></div><div class="turn"><div class="pop">${T(lightBg(bg) ? INK : SUN, "side", { arms: "wave" })}</div><p class="te">Pasen el celular a</p><h1 class="big">${esc(P(id).name)}</h1><p>${uevento(v).replace(/([^!])$/, "$1.")} Que nadie más mire las cartas.</p></div><button class="btn ${bg === SUN ? "ink" : "sun"}" data-a="uver">Ver mis cartas</button></div>`;
  },
  umesa() { const v = uvista(); theme(UBG); stayOn(true); app.innerHTML = `<div class="full ktab rkt ums" style="--bg:${UBG};--fg:#fff"><div class="top"><button class="ico dk" data-a="uquit" aria-label="Salir">${I(IC.x)}</button><div class="vh"><b>La Burra</b><span>${uapp2() ? "Contra la app" : `Juega ${esc(P(v.yo).name)}`}</span></div></div>${umesaIn(v)}</div>`; if (RS.unue) uanima(v); },
  ufin() { const u = ug(), g = u.g, p = (S.upts || {})[u.app ? "a" : "p"] || {}; theme(SUN); stayOn(false); app.innerHTML = `<div class="full" style="--bg:${SUN};--fg:${INK}">${ufinIn(g.burra, g.sal, u.app ? "uyo" : null)}${utabla(g.sal, g.burra, p)}${endBtns("ustart", "Otra ronda", "uset")}</div>`; }
});
// ---- en sala
RV.burra = d => { const v = { ...d.b, yo: d.yo, lim: d.lim, off: d.jug.filter(j => !j.on).map(j => j.id) }; theme(UBG); RS.unue = RS.unue2; app.innerHTML = `<div class="full ktab rkt ums" style="--bg:${UBG};--fg:#fff">${rcabe("La Burra", v.turno === d.yo ? "¡Te toca!" : `Quedan ${v.orden.filter(i => v.cu[i]).length} con cartas`)}${rpill()}${umesaIn(v)}</div>`; if (RS.unue) uanima(v); RS.unue = RS.unue2 = 0; };
LL.ufin = LL["r:burra:fin"] = () => rebuzna(() => app, 4);
RV.burraFin = d => { const p = Object.fromEntries(d.jug.map(j => [j.id, j.p])); rfull(SUN, INK, `${rcabe("Fin de la ronda", "La Burra")}${rpill()}${ufinIn(d.b.burra, d.b.sal, d.yo)}${utabla(d.b.sal, d.b.burra, p)}`, rpie("Otra ronda")); };
SH.uhow = () => open("uhow", "Cómo se juega", `<div class="how vhw">
    <section>${BURRA()}<div><h3>De qué trata</h3><p>La Burra es el <b>as de espadas</b>. Nadie gana: quien se queda sin cartas <b>se salva</b>, y el último, con La Burra en la mano, <b>pierde</b>.</p></div></section>
    <section>${T(SUN, "side", { arms: "wave" })}<div><h3>La escalera</h3><p>Se reparten todas las cartas. Entre todos arman <b>una sola escalera, de un palo a la vez y siempre hacia arriba</b>. Quien tenga el as de ese palo lo baja y empieza. En espadas se empieza con el 2, porque el as es La Burra. Al llegar al rey sigue otro palo, al azar.</p></div></section>
    <section>${T(GREEN, "wink")}<div><h3>Tu turno</h3><p>Baja la carta que sigue, y la siguiente, y todas las que puedas. Cuando no la tengas, <b>róbale una</b> al jugador anterior, sin verla. <b>¿Acertaste?</b> Se baja y sigues jugando. <b>¿Fallaste?</b> Te quedas con esa carta y termina tu turno.</p></div></section>
    <section>${T(BLUE, "side", { phone: GREEN })}<div><h3>Un celular</h3><p>Sin internet. Juegas <b>contra la app</b>, o <b>entre ustedes</b> pasando el celular: antes de cada turno se tapan las cartas.</p></div></section>
    <section>${T(PURP, "yay", { arms: "up" })}<div><h3>Varios celulares</h3><p>De 2 a 12 personas, cada una con sus cartas. Si alguien pierde la conexión, la app juega por esa persona. Si alguien se va, los demás votan si siguen y sus cartas se reparten; el empate termina la partida.</p></div></section></div><button class="btn ink" data-a="close">Entendido</button>`);
Object.assign(A, {
  burra: () => { if (enSala("burra")) rwake(); go("uset"); }, uset: () => { upara(); S.ug = null; go("uset"); }, uhow: () => SH.uhow(),
  ustart: () => {
    const ap = uapp(), h = here(); if (!ap && h.length < 2) { A.people(); return toast(S.players.length > 1 ? "Marca al menos 2 jugadores en el inicio" : "Agrega al menos 2 jugadores", 1); } if (!ap && h.length > 12) return toast("La Burra se juega hasta con 12 personas");
    wake(); bigScreen(); upara(); const ids = ap ? ["uyo", ...UBOT.slice(0, S.set.uriv).map((_, i) => "u" + i)] : h.map(p => p.id); S.ug = { app: ap, g: BU.crear(ids, {}, uaz), ve: null }; if (!ap) { SND.baraja(); return go("upasa"); } usonido(uvista("uyo"), null); RS.unue = 1; go("umesa"); RS.unue = 0; uluego();
  },
  uver: () => { const u = ug(); u.ve = u.g.turno; wake(); SND.n(); go("umesa"); },
  upone: v => { if (S.scr === "rroom") { const b = RS.d.b; return b.turno !== RS.d.yo ? toast("Todavía no te toca") : !b.puede.includes(v) ? toast(v === "As" ? "La Burra no entra en ninguna escalera" : b.puede.length ? "Esa no entra en la escalera" : "No tienes la que sigue: roba una") : ract("poner", v); } if (v === "As") return toast("La Burra no entra en ninguna escalera"); const u = ug(); if (u.g.turno === (u.app ? "uyo" : u.ve) && !BU.puede(u.g, u.g.turno).length) return toast("No tienes la que sigue: roba una"); ujugada((g, id) => BU.poner(g, id, v)); },
  uroba: v => { RS.uro = +v; if (S.scr === "rroom") return ract("robar"); ujugada((g, id) => BU.robar(g, id, uaz)); },
  uquit: () => { upara(); open("uquit", "¿Terminar la partida?", `<p>Se pierde esta ronda. Las burras acumuladas se quedan.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="ubye">Terminar</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="usigue">Seguir jugando</button></div>`); }, usigue: () => { close(); uluego(); }, ubye: () => { shutSheet(); stayOn(false); A.uset(); }
});
if (["umesa", "upasa", "ufin"].includes(S.scr) && !S.ug) S.scr = "home"; if (S.scr === "umesa") { if (!S.ug.app) S.scr = "upasa"; setTimeout(uluego, 600); }

/* ================= JUEGOS DE MESA (juegos.js) ================= */
const FORMAS = {}; document.addEventListener("submit", e => { const f = FORMAS[e.target.dataset.f]; if (f) { e.preventDefault(); f(e.target); } });
let AVI = null; const TJ = window.TTJ({ pkr: { kmueve, kresIn, soles, FELT, brilla: () => LL.kres(), fon: () => FON }, AVI: () => AVI, AN, DORSO, mini, monedas, LL, $, app, S, A, SH, SCR, RV, RJ, RE, PANT, RS, T, I, IC, HAT, FACE, AV, INK, RED, SUN, MINT, BLUE, GREEN, P, XP, UBOT, esc, big, usvg, rcara, go, save, keep, open, close, shutSheet, theme, stayOn, wake, bigScreen, helpBtn, endBtns, modoSeg, enSala, rpanel, rcget, rcput, rcmod, ropt, rcabe, rpill, rfull, rpie, rbarra, ract, toast, SND, buzz, gana, rcorte, here, ly, lightBg, rwake, renv, CATS, sheet, shuffle, compartir, formas: FORMAS, dedo: () => YEMA.on });
const CONVITE = window.TTINV({ T, FACE, HAT, SUIT, RJ, BOMB, pieza: TJ.pieza, moneda: TJ.rev.moneda, pez: TJ.pes.pez, disco: TJ.bac.disco, INK, RED, SUN, BLUE, GREEN, MINT }); // invita.js
const ESP = window.TTESP({ T, SUIT, AN, SND, CONVITE, TJ, INK, RED, SUN, MINT, BLUE, GREEN }); // espera.js: la escena de cada juego mientras conecta
if (!S.vg && ["vready", "vask", "vend"].includes(S.scr)) S.scr = "home";
if (!S.qg && ["qask", "qcount", "qpick", "qhit", "qend"].includes(S.scr)) S.scr = "home";
if (S.scr === "qcount") S.scr = "qask";
if (!S.xg && ["xready", "xplay", "xresult", "xfinal"].includes(S.scr)) S.scr = "home";
if (!S.bg && ["bready", "bplay", "bboom", "bend"].includes(S.scr)) S.scr = "home";
if (!S.game && ["turn", "result", "final"].includes(S.scr)) S.scr = "home";
if (!S.ig && ["ipass", "italk", "ivote", "ireveal", "iresult"].includes(S.scr)) S.scr = "home";
// ---------- Volver: el gesto o botón de atrás de Android hace lo mismo que el botón de arriba a la izquierda. En el inicio, sale de la app
const vuelve = () => {
  if ($(".rev", document)) return A.lrevk(); // la celebración de la racha
  if (!sheet.hidden) { const b = sheet.querySelector('.top [data-a="close"]'); return b ? b.click() : 0; } if (!stage.hidden) return pause(); if (S.scr === "home") return;
  const b = app.querySelector(".top>button.ico:first-child") || app.querySelector('.ends3 [data-a="home"]'); b ? b.click() : toast("Sigue con los botones de la pantalla");
};
const ATR = { w: null, h: !!(history.state && history.state.tt) }, hayAtras = () => S.scr !== "home" || !sheet.hidden || !stage.hidden;
function atras() { if (!VOLVER || !window.CloseWatcher) return; if (!hayAtras()) { if (ATR.w) { ATR.w.destroy(); ATR.w = null; } return; } if (ATR.w) return; const w = ATR.w = new CloseWatcher(); w.onclose = () => { if (ATR.w === w) ATR.w = null; vuelve(); setTimeout(atras, 0); }; }
if (VOLVER) {
  if (window.CloseWatcher) { const o = new MutationObserver(atras); o.observe(app, { childList: true }); o.observe(sheet, { attributes: true, attributeFilter: ["hidden"] }); o.observe(stage, { attributes: true, attributeFilter: ["hidden"] }); }
  else { // navegadores sin CloseWatcher: una parada en el historial que se gasta al volver
    addEventListener("click", () => setTimeout(() => { if (!ATR.h && hayAtras()) try { history.pushState({ tt: 1 }, ""); ATR.h = true; } catch {} }, 0), true);
    addEventListener("popstate", () => { ATR.h = false; vuelve(); });
  }
}
// ---------- Instalar: Te Toca entre las apps del celular. Es la misma página, abierta desde su ícono
const INST = matchMedia("(display-mode:standalone)").matches || navigator.standalone === true, MANZ = /iPhone|iPad|iPod/i.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1; let pideI = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); pideI = e; }); addEventListener("appinstalled", () => { pideI = null; if (sheet.dataset.k === "insta") close(); gana(.6); toast("Listo: Te Toca ya está entre tus apps", 1); });
if (INST && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // que el celular no borre jugadores ni historial por falta de espacio
SH.insta = () => { const n = (k, t) => `<li><b>${k}</b><span>${t}</span></li>`, ic = d => `<i class="iic">${I(d, 20)}</i>`; open("insta", "Instalar Te Toca", `<div class="itel" aria-hidden="true"><div><i style="--c:${GREEN}"></i><span><img src="iconos/192.png" alt=""><b>Te Toca</b></span>${["#FF9A3D", BLUE, "#F7A8C4", "#7A4BD8", SUN, "#0FA3B1"].map(c => `<i style="--c:${c}"></i>`).join("")}</div></div>
    <p class="iti">Ábrelo desde su ícono, sin buscar el enlace. Es el mismo Te Toca: funciona sin internet y se actualiza solo.</p><button class="btn" data-a="instya">Instalar ahora</button>
    <section class="ips" id="ip-a"><h3>En Android, con Chrome</h3><ol>${n(1, `Toca los tres puntos ${ic("M12 5.500v.01M12 12v.01M12 18.500v.01")} de arriba`)}${n(2, "Elige <b>Agregar a la pantalla principal</b>")}${n(3, "Toca <b>Instalar</b>")}</ol><p>Si abriste el enlace desde WhatsApp, elige primero <b>Abrir en Chrome</b> en esos tres puntos.</p></section>
    <section class="ips" id="ip-i"><h3>En iPhone, con Safari</h3><ol>${n(1, `Toca <b>Compartir</b> ${ic("M12 14.500V4M8.500 7L12 3.500 15.500 7M7 10.500H5.500v9.500h13v-9.500H17")}. Si no lo ves, está en el menú de la página`)}${n(2, "Elige <b>Agregar a Inicio</b>")}${n(3, "Deja encendido <b>Abrir como app web</b> y toca <b>Agregar</b>")}</ol></section>
    <p class="iti ch">La primera vez, ábrelo con internet y espera un minuto a que se guarde completo.</p>`); };
A.insta = () => SH.insta();
A.instya = async () => {
  if (INST) return toast("Ya lo tienes: estás usando la app instalada", 1);
  if (pideI) { const e = pideI; pideI = null; try { await e.prompt(); } catch { } return; }
  toast("En este celular se hace con los pasos de abajo", 1); const c = $(MANZ ? "#ip-i" : "#ip-a"); if (!c) return; c.scrollIntoView({ block: "center", behavior: AN.si() ? "smooth" : "auto" }); if (AN.si()) c.animate([{ scale: 1 }, { scale: 1.035, offset: .3 }, { scale: 1, offset: .6 }, { scale: 1.02, offset: .8 }, { scale: 1 }], { duration: 700, delay: 250 });
};
if (enPC) window.TTPC.abre({ FE, T, I, INK, RED, SND, AN, CONVITE, esc, sala: /^[A-Z]{4}$/.test(INV) ? INV : "", nombre: j => (RJ[j] || TJ.J[j] || { n: { charadas: "Charadas", bomba: "Bomba", tabu: "Palabra prohibida", lobo: "Lobo", bingo: "Bingo" }[j] }).n, listo: () => { try { sessionStorage.setItem("tt.pc", "1"); } catch {} if (navigator.maxTouchPoints) { S.pcok = 1; save(); } if (S.scr === "rroom" && S.rm && rurl()) { RS.t0 = Date.now(); rcon(); } draw(); if (S.scr === "runir") llenacod(); guarda(); recuerda(); avisa(); } });
else draw();
const recuerda = () => { if (location.hostname === "localhost" && !/[?&]reto\b/.test(location.search)) return; REC.ok = true; if (!NUEVO && !new URLSearchParams(location.search).get("va")) REC.abrio(); }; // en localhost se prueba con ?reto
// Llegó la medianoche o se volvió a la app otro día: si toca otra ropa, se cambia sin cortar nada
FE.vigila(() => { if (quieta(S.scr) && sheet.hidden && !/INPUT/.test((document.activeElement || {}).tagName) && !document.querySelector("#pc")) draw(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (REC.lee()) REC.pon(); } else if (REC.ok) REC.abrio(); });
if (!enPC) recuerda();
// Página web propia: se guarda completa en el celular para jugar sin internet
// Versión nueva descargada: se aplica en el inicio, nunca a media partida
const SW = window.TT_WEB && "serviceWorker" in navigator ? navigator.serviceWorker : null, NV = { reg: null, pide: 0, t: 0 };
AVI = window.TTAVI({ S, A, SW, MANZ, INST, RETO: TJ.reto, open, close, toast, save, keep, go, quieta, SND, INK });
const VA = new URLSearchParams(location.search).get("va"); if (VA) { try { history.replaceState(null, "", location.pathname); } catch {} } // se abrió desde la notificación
const avisa = () => { AVI.deja(); AVI.alDia(); AVI.pinta(); if (VA) { REC.pend = false; setTimeout(() => AVI.lleva(VA), 350); } }; if (!enPC) avisa();
const NVT = "Buscar versión nueva", nvdice = t => { const e = $("#nver"); if (e) e.textContent = t; }, nvbusca = () => { if (!NV.reg || navigator.onLine === false) return Promise.resolve(); NV.t = Date.now(); return NV.reg.update(); };
const guarda = () => { if (!SW) return;
  if (SW.controller) SW.addEventListener("controllerchange", () => { window.ttNueva = 1; if (NV.pide || quieta(S.scr) && (sheet.hidden || sheet.dataset.k === "lrec") && !/INPUT/.test((document.activeElement || {}).tagName)) { if (sheet.dataset.k === "lrec") try { sessionStorage.removeItem("tt.rec"); } catch {} save(); location.reload(); } });
  const mira = w => { if (!w) return; if (SW.controller) nvdice("Bajando la versión nueva…"); w.addEventListener("statechange", () => { if (w.state === "activated" && !SW.controller) toast("Listo: ya puedes jugar sin internet"); if (w.state === "redundant" && NV.pide) { NV.pide = 0; toast("Se cortó la descarga. Prueba otra vez con buena señal"); nvdice(NVT); } }); };
  SW.register("sw.js", { updateViaCache: "none" }).then(r => { NV.reg = r; mira(r.installing); r.addEventListener("updatefound", () => mira(r.installing)); nvbusca().catch(() => {}); }).catch(() => {});
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - NV.t > 60000) nvbusca().catch(() => {}); });
  if (S.ver && S.ver !== window.TT_VER) setTimeout(() => toast("Te Toca se actualizó"), 500); if (S.ver !== window.TT_VER) { S.ver = window.TT_VER; save(); }
};
if (!enPC) guarda();
A.nvbusca = async () => {
  if (!SW || !NV.reg) return toast("Este navegador no guarda la app"); if (navigator.onLine === false) return toast("Necesitas internet para buscar una versión nueva");
  nvdice("Buscando…"); try { await nvbusca(); } catch { nvdice(NVT); return toast("No se pudo revisar. Prueba en un momento"); }
  if (NV.reg.installing || NV.reg.waiting || window.ttNueva) { NV.pide = 1; if (window.ttNueva) { save(); return location.reload(); } nvdice("Bajando la versión nueva…"); return toast("Hay una versión nueva. Se abrirá sola al terminar"); }
  nvdice(NVT); toast("Ya tienes la última versión");
};
if (S.reopen) { S.reopen = null; save(); setTimeout(() => { if (S.scr === "setup") { SH.tilt(); if (!G.live) askSensor(); } }, 300); }
}

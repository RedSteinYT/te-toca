"use strict";
// Lo común de los juegos de uno que en las salas se corren: el reloj, la fila con lo que lleva cada quien, rendirse, las marcas y la pantalla final
// Las reglas comunes están en motores2.js (carrera)
window.TTCAR = K => {
  const { AN, $, app, S, A, RS, T, I, IC, AV, INK, RED, SUN, BLUE, P, keep, save, open, theme, stayOn, endBtns, rbarra, SND, buzz, sheet, PANT, gm, vista, Q, NOM, pl, tit, miro, mover, kit } = K;
  const { fila, est, suma, BAND, boton } = kit, JU = new Set(), reloj = s => `${s / 60 | 0}:${String(s % 60).padStart(2, "0")}`, dura = s => s < 60 ? pl(s, "segundo", "segundos") : `${s / 60 | 0} min${s % 60 ? ` ${s % 60} s` : ""}`;
  const cual = () => S.scr === "rroom" ? RS.d && RS.d.b && RS.d.fase === "juego" && RS.d.juego : S.scr === "gmesa" && gm() && gm().j, aqui = () => S.scr === "rroom" ? [RS.d.b, { yo: RS.d.yo, d: RS.d }] : vista();
  // Lo que falta para poder seguir sale del reloj de la sala: así recargar no lo salta, y con la partida en pausa se detiene
  const hielo = () => { const d = RS.d, y = d && d.b && d.b.yo; if (S.scr !== "rroom" || !y || !y.h || d.fase !== "juego" || d.b.fin) return 0; const q = d.pausa ? d.resta : d.resta - (Date.now() - RS.en); return Math.max(0, y.h - d.b.ms - Math.max(0, d.lim - Math.max(0, q))); };
  const activo = v => !v.fin && v.yo && !v.yo.ok && !v.yo.ya;
  let rel = 0; const marcha = () => rel = rel || setInterval(() => { // el reloj de quien juega solo corre nada más con el tablero a la vista
    const j = cual(); if (!JU.has(j)) { clearInterval(rel); rel = 0; return; }
    const e = $("#crhn"); if (e) { const h = hielo(), n = String(Math.ceil(h / 1000)); if (h && e.textContent !== n) { e.textContent = n; SND.tick(); } if (!h) { SND.ok(); buzz(40); keep(); } }
    if (S.scr !== "gmesa" || !gm().app || gm().g.fin || document.hidden || !sheet.hidden) return; const g = gm().g, t = Date.now(); if (!g.tic || t - g.tic > 2500) { g.tic = t; return; } if (t - g.tic < 1000) return; g.tic += 1000; g.seg = (g.seg || 0) + 1; const q = $("#crt"); if (q) q.textContent = reloj(g.seg); if (g.seg % 5 === 0) { kit.anota(gm()); save(); }
  }, 250);
  // Arriba de la mesa. izq: lo que cuenta ese juego. En la sala va además el tiempo que queda y cuánto lleva cada quien
  const info = (v, x, izq, uni = "") => { marcha(); if (v.m === "solo") { if (!v.fin) x.gm.g.tic = x.gm.g.tic || Date.now(); return `<div class="sdi">${izq || "<span></span>"}<b id="crt">${reloj(x.gm.g.seg || 0)}</b></div>`; }
    return `<div class="jpt" ${v.fin ? 'style="visibility:hidden"' : ""}>${rbarra()}<b id="rclk"></b></div>${fila(v, x, i => { const r = v.r[i]; return [`<span class="sdq">${r.ok ? "Terminó" : r.fn ? "Se rindió" : `<i style="--q:${Math.max(0, Math.min(1, r.q / v.todo)).toFixed(3)}"></i>${uni ? uni(r, v) : `${r.q} de ${v.todo}`}`}</span>`, r.ok ? "ok" : r.fn ? "out" : ""]; }, "sdl")}${izq ? `<div class="sdi cri">${izq}</div>` : ""}`; };
  const helado = (t = "¡Espera!") => { const h = hielo(); return h ? `<div class="crh" role="status"><b id="crhn">${Math.ceil(h / 1000)}</b><p>${t}</p></div>` : ""; };
  // El panel de abajo guarda su sitio cuando se termina: nada salta
  const cierra = (v, x, h, o = {}) => { const solo = v.m === "solo", y = v.yo, cap = (cara, t, s) => `<div class="lcap"><div class="lfue" aria-hidden="true" inert>${h.replace(/ (?:data-[av]|id)="[^"]*"/g, "")}</div><div class="lsob"><div class="lca">${T(solo ? cara === "yay" ? RED : BLUE : AV[P(x.yo).c % AV.length], cara, { arms: cara === "yay" ? "up" : "" })}<p class="ut"><b>${t}</b><span>${s}</span></p></div></div></div>`;
    if (!y) return miro(v); if (y.ok) return cap("yay", solo ? o.gana || "¡Resuelto!" : "¡Terminaste!", solo ? `En ${dura(x.gm.g.seg || 0)}` : v.fin ? "Vamos a ver cómo quedaron" : "Espera a los demás"); if (v.fin) return cap("meh", solo ? o.pierde || "Aquí va la solución" : "¡Se acabó!", solo ? o.sigue || "Suerte con el siguiente" : "Vamos a ver cómo quedaron"); return y.ya ? cap("meh", "Te rendiste", "Espera a los demás") : h; };
  const rinde = v => `<button class="link jri" data-a="crin">Me rindo</button>`, bRinde = () => boton("crin", BAND, "Me rindo");
  A.crin = () => open("crin", "¿Te rindes?", `<p>${S.scr === "rroom" ? "Ya no podrás seguir en esta partida. La solución sale cuando terminen los demás." : "Termina este tablero."}</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="crin2">Me rindo</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" data-a="close">Sigo intentando</button></div>`);
  A.crin2 = () => { K.shutSheet(); K.mover({ a: "listo" }); };
  // Las marcas de quien juega solo, una por cada nivel. menos: gana el número más chico
  const marca = (j, k, n, menos) => { const o = est(j), r = o.rec = { ...o.rec }, a = r[k], nueva = a == null || (menos ? n < a : n > a); if (nueva) r[k] = n; S.est[j] = o; return { nueva: nueva && a != null, primera: a == null, mejor: r[k], antes: a }; }, mejor = (j, k) => (est(j).rec || {})[k];
  const final = (j, { ok, cara, t, s, cel, h = "", boton: b = "Otro tablero", bien = RED, hat }) => { theme(SUN); stayOn(false); app.innerHTML = `<div class="full jfin lfin" style="--bg:${SUN};--fg:${INK}"><div class="lhe"><div class="pop">${T(ok ? bien : BLUE, cara || (ok ? "yay" : "meh"), { arms: ok ? "up" : "", hat: hat || "" })}</div><div><h1 class="big">${t}</h1><p class="te">${s}</p></div></div><div class="lpt tres">${cel.map(([n, u]) => `<div><strong${String(n).length > 5 || /[a-z]{4}/i.test(n) ? ` class="crl"` : ""}>${n}</strong><span>${u}</span></div>`).join("")}</div>${h}${endBtns("gstart", b, PANT[j])}</div>`; };
  const vez = (r, x) => r.ok ? `Terminó en ${reloj(Math.round(r.ms / 1000))}` : ""; // para la tabla del final de una sala
  const tabla = { det: (v, i) => { const r = v.r[i]; return vez(r) || `Llegó a ${r.q} de ${v.todo}`; }, orden: (v, i) => v.r[i].ok ? 1e9 - v.r[i].ms : v.r[i].q, tu: t => t.replace(/^Terminó/, "Terminaste").replace(/^Llegó/, "Llegaste").replace(/^Resolvió/, "Resolviste"), fin: v => { const w = v.fin.g[0]; return !w ? "Nadie avanzó" : v.r[w].ok ? `En ${dura(Math.round(v.r[w].ms / 1000))}` : "Fue quien más avanzó"; }, nadie: () => "Nadie terminó" };
  // Los avisos de los demás suenan igual en todas las carreras. Devuelve si ya se encargó
  const ajeno = (v, x) => { const e = v.ev, yo = e.id === x.yo; if (yo || v.m !== "sala") return false; if (e.llega) { SND.aviso(); if (e.pri && !v.fin) K.toast(`${P(e.id).name} terminó. ¡Quedan 3 minutos!`, 1); } else if (e.k === "rinde" || e.k === "sale") SND.tap(); else if (e.k === "tiempo") SND.tick(); return true; };
  const cierraHoja = v => { if (["crin", "ngre"].includes(sheet.dataset.k) && !sheet.hidden && (v.fin || !activo(v))) K.shutSheet(); };
  /* ---------- los que se juegan al toque: en la sala, este celular lleva su propia cuenta y le manda las jugadas al servidor en tandas ---------- */
  // Cada juego pone en pista(j, o): suena(e, v) y anima(e, v), lo de una jugada; no(m, v, y), cuando no se puede; y espera, cuánto se ve un tablero resuelto antes de pasar al siguiente
  const { pi } = MO.U, PIS = {}; let loc = null, tan = [], cron = 0;
  const pista = (j, o) => { JU.add(j); PIS[j] = { espera: 1300, ...o }; };
  const mio = (v, x) => { if (v.m === "solo" || !v.yo || v.fin || !x.d) return v.yo; const k = `${x.d.juego}/${x.d.sala}/${x.d.ronda}`, q = loc && loc.k === k && loc.j; if (!q || v.yo.k > q.k || v.yo.k < q.k && !tan.length && Date.now() - loc.en > 4000 || v.yo.ya && !q.ya) { loc = { k, j: { ...v.yo }, en: Date.now() }; tan = []; } return loc.j; };
  // El tablero que se ve: el que va, o por un momento el que se acaba de resolver
  const cual1 = (v, x) => { const j = mio(v, x); if (!j) return { t: v.T[0], s: MO[cual() || v.ju].J.ini(v.T[0]), n: 0, mira: 1 }; const w = v.m === "sala" && loc && loc.ve; if (w && !v.fin && Date.now() < w.hasta) return { t: v.T[w.n], s: w.s, n: w.n, mv: w.mv, sale: 1, j }; const n = Math.min(j.n, v.T.length - 1); return { t: v.T[n], s: j.s, n, mv: j.mv, hi: j.hi.length, sale: j.n >= v.T.length ? 1 : 0, j }; };
  const envia = () => { clearTimeout(cron); cron = 0; if (!tan.length) return; const L = tan; tan = []; if (loc) loc.en = Date.now(); if (S.scr === "rroom") K.ract("j", { a: "va", L }); };
  const puede = (v, x) => { const j = mio(v, x); return activo(v) && !!j && !j.ya && j.n < v.T.length && !cual1(v, x).sale; };
  const juega = m => {
    const j = cual(), o = PIS[j]; if (!o) return false; const [v, x] = aqui(), J = MO[j].J; if (!puede(v, x)) return false;
    if (v.m === "solo") { if (!pi.va(J, v.T, { ...v.yo }, m, v.dia)) { if (o.no) o.no(m, v, v.yo); return false; } mover({ a: "va", L: [m] }); return true; }
    const y = mio(v, x), e = pi.va(J, v.T, y, m, v.dia); if (!e) { if (o.no) o.no(m, v, y); return false; } tan.push(m); if (e.otro) { loc.ve = { n: e.q, s: e.s, mv: e.mv, hasta: Date.now() + o.espera }; setTimeout(() => { if (cual() === j) { keep(); if (PIS[j].nuevo) PIS[j].nuevo(); } }, o.espera + 20); }
    clearTimeout(cron); if (e.sale || tan.length > 30) envia(); else cron = setTimeout(envia, 220); keep(); o.suena(e, v); if (AN.si()) o.anima(e, v); return true;
  };
  addEventListener("pagehide", envia); document.addEventListener("visibilitychange", () => { if (document.hidden) envia(); });
  A.crun = () => { juega("u"); }; A.crre = () => { juega("r"); };
  const DES = "M9 6L4 11l5 5M4 11h10.500a4.500 4.500 0 0 1 0 9H11", OTRA = "M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5";
  // Los botones de abajo. En el reto del día no se deshace, y con «sd» tampoco se ofrece: en Nonogramas se borra con el dedo
  const botones = (v, e, o = {}) => `<div class="lbt cbt n${v.dia || o.sd ? 2 : 3}">${v.dia || o.sd ? "" : boton("crun", DES, "Deshacer", "", "", !e.hi)}${boton(o.rea || "crre", OTRA, o.re || "Reiniciar", "", "", !e.mv && !e.hi)}${boton("crin", BAND, "Me rindo")}</div>`;
  const abajo = (v, x, e, t, s, o = {}) => cierra({ ...v, yo: v.yo && { ...v.yo, ok: v.yo.ok || !!e.j && e.j.n >= v.T.length } }, x, `<p class="ut"><b>${t}</b><span>${s}</span></p>${o.h || ""}${o.bt || botones(v, e, o)}`, o);
  const serie = (r, v) => `${Math.min(r.n + (r.ok ? 0 : 0), v.todo)} de ${v.todo}`, cuantos = (v, e) => v.todo > 1 ? `<span class="cse" aria-label="Tablero ${e.n + 1} de ${v.todo}">${Array.from({ length: v.todo }, (_, k) => `<i class="${k < e.n || e.sale && k === e.n ? "ya" : k === e.n ? "va" : ""}">${k < e.n || e.sale && k === e.n ? I(IC.ok, 14, "currentColor") : k + 1}</i>`).join("")}</span>` : "";
  // Lo que hacen igual los seis cuando llega una novedad: devuelve la jugada propia si toca que suene y se mueva (solo jugando sin sala)
  const llegaron = (v, x) => { const e = v.ev; cierraHoja(v); if (e.k === "abre") { loc = null; tan = []; return null; } if (ajeno(v, x) || v.m === "sala") return null; if (e.k === "rinde") SND.skip(); return e.k === "va" ? e : null; };
  const tabla3 = { ...tabla, det: (v, i) => { const r = v.r[i]; return vez(r) || (v.todo > 1 ? `Resolvió ${Math.min(r.n, v.todo)} de ${v.todo}` : `Llegó al ${Math.round(r.q * 100)} %`); } };
  // Nueve colores que se distinguen también por su figura: así nadie depende de ver bien los colores
  const COLS = [["#E8412F", "#A92417"], ["#2F6BFF", "#1C3FB0"], ["#FFC531", "#C08A00"], ["#2FB866", "#17803F"], ["#8A4BE0", "#5A2A9E"], ["#FF8A2B", "#C25A08"], ["#FF6FB5", "#C23A80"], ["#29C4D8", "#0E8698"], ["#9A6238", "#643A1A"]];
  const FIGS = [`<circle r="5" fill="none" stroke="#fff" stroke-width="4"/>`, `<path d="M0-9l2.600 5.700 6.200.7-4.600 4.200 1.300 6.100L0 3.700l-5.500 3 1.300-6.100-4.600-4.200 6.200-.7z"/>`, `<path d="M0 8C-13-1-8-9-3.500-8-1.300-7.500 0-5.500 0-4.500 0-5.500 1.300-7.500 3.500-8 8-9 13-1 0 8z"/>`, `<rect x="-6" y="-6" width="12" height="12" rx="2"/>`, `<path d="M3.500-8.500A8.600 8.600 0 1 0 8.500 3.500 7 7 0 0 1 3.500-8.500z"/>`, `<path d="M0-8.500L8.500 6.500h-17z" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/>`, `<path d="M-2.800-8h5.600v5.200H8v5.600H2.800V8h-5.600V2.800H-8v-5.600h5.200z"/>`, `<path d="M0-9.500q8 9.500 6.200 13.300a6.700 6.700 0 0 1-12.400 0Q-8 0 0-9.500z"/>`, `<path d="M0-9L7.500 0 0 9-7.500 0z"/>`];
  const figura = (k, x, y, z = 1) => `<g transform="translate(${x} ${y}) scale(${z})" fill="${k === 2 ? "#5A3D00" : "#fff"}">${FIGS[k]}</g>`;
  return { usa: j => JU.add(j), reloj, dura, aqui, hielo, helado, activo, info, cierra, rinde, bRinde, marca, mejor, final, tabla, tabla3, ajeno, cierraHoja, suma, est, pista, juega, puede, cual1, abajo, serie, cuantos, llegaron, COLS, FIGS, figura };
};

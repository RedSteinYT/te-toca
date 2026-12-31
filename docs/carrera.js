"use strict";
// Lo común de los juegos de uno que en las salas se corren: el reloj, la fila con lo que lleva cada quien, rendirse, las marcas y la pantalla final
// Las reglas comunes están en motores2.js (carrera)
window.TTCAR = K => {
  const { AN, $, app, S, A, RS, T, I, IC, AV, INK, RED, SUN, BLUE, P, keep, save, open, theme, stayOn, endBtns, rbarra, SND, buzz, sheet, PANT, gm, vista, Q, NOM, pl, tit, miro, kit } = K;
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
  const final = (j, { ok, cara, t, s, cel, h = "", boton: b = "Otro tablero", bien = RED, hat }) => { theme(SUN); stayOn(false); app.innerHTML = `<div class="full jfin lfin" style="--bg:${SUN};--fg:${INK}"><div class="lhe"><div class="pop">${T(ok ? bien : BLUE, cara || (ok ? "yay" : "meh"), { arms: ok ? "up" : "", hat: hat || "" })}</div><div><h1 class="big">${t}</h1><p class="te">${s}</p></div></div><div class="lpt tres">${cel.map(([n, u]) => `<div><strong${String(n).length > 5 ? ` class="crl"` : ""}>${n}</strong><span>${u}</span></div>`).join("")}</div>${h}${endBtns("gstart", b, PANT[j])}</div>`; };
  const vez = (r, x) => r.ok ? `Terminó en ${reloj(Math.round(r.ms / 1000))}` : ""; // para la tabla del final de una sala
  const tabla = { det: (v, i) => { const r = v.r[i]; return vez(r) || `Llegó a ${r.q} de ${v.todo}`; }, orden: (v, i) => v.r[i].ok ? 1e9 - v.r[i].ms : v.r[i].q, tu: t => t.replace(/^Terminó/, "Terminaste").replace(/^Llegó/, "Llegaste").replace(/^Resolvió/, "Resolviste"), fin: v => { const w = v.fin.g[0]; return !w ? "Nadie avanzó" : v.r[w].ok ? `En ${dura(Math.round(v.r[w].ms / 1000))}` : "Fue quien más avanzó"; }, nadie: () => "Nadie terminó" };
  // Los avisos de los demás suenan igual en todas las carreras. Devuelve si ya se encargó
  const ajeno = (v, x) => { const e = v.ev, yo = e.id === x.yo; if (yo || v.m !== "sala") return false; if (e.llega) { SND.aviso(); if (e.pri && !v.fin) K.toast(`${P(e.id).name} terminó. ¡Quedan 3 minutos!`, 1); } else if (e.k === "rinde" || e.k === "sale") SND.tap(); else if (e.k === "tiempo") SND.tick(); return true; };
  const cierraHoja = v => { if (sheet.dataset.k === "crin" && !sheet.hidden && (v.fin || !activo(v))) K.shutSheet(); };
  return { usa: j => JU.add(j), reloj, dura, aqui, hielo, helado, activo, info, cierra, rinde, bRinde, marca, mejor, final, tabla, ajeno, cierraHoja, suma, est };
};

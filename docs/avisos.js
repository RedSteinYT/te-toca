"use strict";
// La notificación del reto del día. El permiso es de esta página; el servidor de avisos (carpeta avisos) solo sabe a qué dirección avisar.
// El dibujo y el texto los pone sw.js con lo que esta página le deja anotado en "tt-aviso": así la racha nunca sale del celular.
window.TTAVI = K => {
  const { S, A, SW, MANZ, INST, RETO, open, close, toast, save, keep, go, quieta, SND, INK, enSala } = K, URL_ = window.TT_AVISOS, zona = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Lima";
  const hay = !!(SW && URL_ && "PushManager" in window && "Notification" in window), activa = () => !!S.set.avisa && hay && Notification.permission === "granted";
  // Encendida de verdad: con permiso y con al menos un juego elegido
  const on = () => activa() && RETO.alguno(), ventana = () => S.set.recu !== false && RETO.alguno();
  // Cada quien elige una sola hora. Los demás avisos se calculan solos, salen únicamente si aún le falta un reto y solo si valen la pena:
  // el de las 10 p. m. ("antes de dormir"), si eligió una hora anterior, y entre los dos los que hagan falta para que no pasen más de unas seis horas en silencio: con 4 horas libres va uno, con 12 dos y con 15 tres.
  // Así, 6 a. m. son cinco avisos (6, 10, 2, 6 y 10), 9 a. m. son cuatro (9, 1, 6 y 10), 3 p. m. son tres, 7 p. m. son dos y 11 p. m. es uno. avisos/lib/comun.mts no acepta más de cinco
  const DESDE = 6, HASTA = 23, DORMIR = 22, hora = () => { const h = S.set.avh; return Number.isInteger(h) && h >= DESDE && h <= HASTA ? h : 19; };
  // Nunca menos de tres casillas: la que no hace falta va en 0
  const plan = (h = hora()) => { const g = DORMIR - h, m = g >= 15 ? 3 : g >= 12 ? 2 : g >= 4 ? 1 : 0; return [h, ...(m ? Array.from({ length: m }, (_, i) => h + Math.ceil(g * (i + 1) / (m + 1) - .5)) : [0]), g > 0 ? DORMIR : 0]; }, horas = () => plan().filter(h => h), dice = h => `${h % 12 || 12} ${h < 12 ? "a" : "p"}. m.`, cuando = (h = hora()) => (h === 13 ? "a la " : "a las ") + dice(h);
  // Lo que sw.js necesita saber para dibujar el aviso, aunque la app esté cerrada
  const anota = async () => { if (!window.caches || !SW) return; try { const c = await caches.open("tt-aviso"); await c.put("racha", new Response(JSON.stringify({ ...RETO.resumen(), hs: horas() }))); } catch {} };
  const pide = (q, o) => fetch(`${URL_}/${q}`, o ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(o) } : { cache: "no-store" }).then(async r => { if (!r.ok) throw Object.assign(new Error(q), { n: r.status }); return r.json(); });
  const bytes = t => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const corta = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("lento")), 15000))]);
  const buzon = async nuevo => { const r = await corta(SW.ready); let s = await r.pushManager.getSubscription(); if (s || !nuevo) return s; const { k } = await corta(pide("clave")); return corta(r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(k) })); };
  // Al día con el servidor: una vez por día, y cada vez que cambia si falta algún reto
  // ya: la app cree que sigue anotada. Si el servidor dice que no la tiene, el buzón de antes murió y hay que pedir otro
  const otro = async () => { const s = await buzon(false); if (s) await s.unsubscribe(); return buzon(true); };
  let va = null; const sincroniza = (hola) => va = (va || Promise.resolve()).catch(() => {}).then(async () => {
    // Sin ningún juego elegido, el servidor olvida este celular; al elegir uno, se vuelve a anotar con el mismo permiso
    if (!RETO.alguno()) { const a = S.avi; if (a && a.s) { await corta(pide("borra", { s: a.s, z: a.z })); S.avi = null; save(); } return; }
    let s = await buzon(true); const z = zona(), hecho = !RETO.falta(1), a = S.avi || {}, d = RETO.dia(), hs = horas(), f = s => [s.endpoint, z, d, hecho, hs].join("|"); if (!hola && a.f === f(s)) return;
    const envia = ya => corta(pide("anota", { s: s.toJSON(), z, hecho, a: hs, ...(hola ? { hola: true } : {}), ...(ya ? { ya: true } : {}), ...(a.z && a.z !== z || a.s && a.s.endpoint !== s.endpoint ? { antes: { s: a.s || s.toJSON(), z: a.z || z } } : {}) }));
    let r; try { r = await envia(!hola && !!a.s && a.s.endpoint === s.endpoint); } catch (e) { if (!hola || e.n !== 410) throw e; toast("Ya casi…"); s = await otro(); r = await envia(); } // un buzón recién creado a veces nace muerto: se pide otro sin molestar
    if (r.otra) { s = await otro(); await envia(); }
    S.avi = { f: f(s), z, s: s.toJSON() }; save();
  });
  // Si ya cumplió, o ya hizo el reto que nombra, la notificación que quedó arriba se va sola
  const limpia = async () => { try { const r = await SW.getRegistration(); const nada = !RETO.falta(1), m = RETO.resumen().j; (await r.getNotifications({ tag: "reto" })).forEach(n => { const e = m[(n.data || {}).j]; if (nada || e && (e.h || e.x)) n.close(); }); } catch {} };
  const alDia = () => { anota(); if (SW) limpia(); if (S.set.avisa && hay && Notification.permission !== "granted" && Notification.permission !== "default") { S.set.avisa = false; save(); } if (activa() && navigator.onLine !== false) sincroniza().catch(() => {}); };
  addEventListener("online", alDia); let tg = 0; document.addEventListener("visibilitychange", () => { if (!document.hidden) alDia(); else if (tg) { clearTimeout(tg); tg = 0; alDia(); } }); // si se va justo después de un cambio, el cambio viaja igual
  let pidiendo = false; const prende = async () => {
    if (!SW || !URL_) return toast("Las notificaciones funcionan en la página de Te Toca, no en este link", 1);
    if (MANZ && !INST) { toast("En iPhone, primero agrega Te Toca a tu inicio y ábrelo desde su ícono", 1); return A.insta(); }
    if (!hay) return toast("Este navegador no puede mostrar notificaciones. Prueba con Chrome", 1);
    if (Notification.permission === "denied") return open("avno", "Están bloqueadas", `<p>Tu celular tiene bloqueadas las notificaciones de Te Toca. Para permitirlas:</p><section class="ips"><ol>${(MANZ ? ["Abre <b>Ajustes</b> y entra a <b>Notificaciones</b>", "Busca <b>Te Toca</b>", "Enciende <b>Permitir notificaciones</b>"] : ["Mantén el dedo sobre el ícono de <b>Te Toca</b>, o abre el menú de Chrome si juegas desde ahí", "Entra a <b>Información</b> o <b>Configuración del sitio</b>", "En <b>Notificaciones</b>, elige <b>Permitir</b>"]).map((t, i) => `<li><b>${i + 1}</b><span>${t}</span></li>`).join("")}</ol></section><button class="btn ink" style="margin-top:18px" data-a="close">Entendido</button>`);
    if (navigator.onLine === false) return toast("Para activarlas necesitas internet un momento", 1);
    if (pidiendo) return; pidiendo = true; try {
      if (await Notification.requestPermission() !== "granted") return toast("Sin ese permiso no te puedo avisar. Puedes intentarlo cuando quieras", 1);
      toast("Activando…"); S.set.avisa = true; await anota(); await sincroniza(true); save(); keep(); pinta(); SND.acierta(); toast(`Listo: te aviso ${cuando()} si te falta un reto`);
    } catch (e) { S.set.avisa = false; S.avi = null; save(); keep(); pinta(); buzon(false).then(s => s && s.unsubscribe()).catch(() => {}); // el próximo intento empieza limpio
      toast(navigator.onLine === false || e.message === "Failed to fetch" ? "Se cortó el internet. Prueba otra vez" : "No se pudieron activar. Prueba en un momento", 1); } finally { pidiendo = false; }
  };
  const apaga = async () => { S.set.avisa = false; const a = S.avi; S.avi = null; save(); keep(); pinta(); toast("Listo: ya no te envío notificaciones"); try { const s = await buzon(false); if (s) { await pide("borra", { s: s.toJSON(), z: a && a.z || zona() }).catch(() => {}); await s.unsubscribe(); } } catch {} };
  A.lavisa = v => { const q = v == null ? !on() : v === "true"; if (q && !RETO.alguno()) { RETO.sigue(null, true); if (activa()) return guarda(); } return q ? on() ? toast(`Ya están encendidas: te aviso ${cuando()} si te falta un reto`) : prende() : S.set.avisa ? apaga() : toast("Están apagadas"); };
  // Un cambio de hora se guarda al instante y viaja cuando se deja de tocar
  const guarda = (hora = true) => { save(); keep(); pinta(); clearTimeout(tg); tg = 0; if (!activa()) return void anota(); tg = setTimeout(async () => { tg = 0; anota(); limpia(); try { if (navigator.onLine === false) throw 0; await sincroniza(); if (hora) toast(`Listo: te aviso ${cuando()} si te falta un reto`); } catch { toast("Sin internet. Tu cambio queda guardado y se activa cuando vuelva", 1); } }, 900); };
  // Los juegos: "seis" cambia, "seis+" lo quiere y "seis-" no. El interruptor de sus ajustes dice Sí solo si algo se lo va a recordar
  const si = j => RETO.sigo(j) && (S.set.recu !== false || activa()), como = j => !si(j) ? "Este no te lo recuerdo" : [S.set.recu !== false && "al abrir Te Toca", activa() && `con aviso ${cuando()}`].filter(Boolean).join(" y ").replace(/^./, c => c.toUpperCase());
  A.lavjue = v => { const j = v.replace(/[+-]$/, ""), q = v === j ? !RETO.sigo(j) : v.endsWith("+"); RETO.sigue(j, q); if (q && v !== j && !si(j)) S.set.recu = true; guarda(false); SND[q ? "ok" : "corcho"](); toast(q ? `Listo: te recuerdo el reto de ${RETO.nombre(j)}` : RETO.alguno() ? `Listo: ya no te recuerdo el reto de ${RETO.nombre(j)}` : "Sin ningún juego elegido, no te recuerdo nada"); };
  A.lavabr = v => { S.set.recu = v === "true"; if (S.set.recu && !RETO.alguno()) RETO.sigue(null, true); guarda(false); };
  const pon = h => { if (h === hora()) return; S.set.avh = h; guarda(); };
  A.lavhor = v => { const n = HASTA - DESDE + 1; pon(DESDE + (hora() - DESDE + +v + n) % n); };
  addEventListener("input", e => { if (e.target.id === "avr") pon(+e.target.value); });
  // El cielo de la hora elegida: el sol cruza el día y al anochecer sale la luna. Se puede arrastrar
  const rato = h => h < 12 ? "m" : h < 18 ? "t" : "n", ESTR = `<g fill="#fff">${[[22, 16], [58, 36], [96, 14], [138, 30], [176, 12], [214, 34], [300, 18], [268, 58], [40, 62]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 2.2}"/>`).join("")}</g>`;
  const SOL = `<circle r="21" fill="#FFE38A" opacity=".55"/><circle r="14.5" fill="#FFC531"/>`, LUNA = `<path d="M3-17a17 17 0 1 0 14 25A20 20 0 0 1 3-17z" fill="#FFE38A"/>`;
  const CIELO = { m: `<path d="M0 0H320V90H0z" fill="#FFD28A"/><path d="M0 0H320V34H0z" fill="#FFE8B8"/>`, t: `<path d="M0 0H320V90H0z" fill="#6CC6F5"/><path d="M0 40H320V90H0z" fill="#9ADBFA"/>`, n: `<path d="M0 0H320V90H0z" fill="#141A40"/>${ESTR}` };
  const SUELO = { m: ["#5FB878", "#3E9B57"], t: ["#5FB878", "#3E9B57"], n: ["#26347F", "#2B3C8F"] };
  const sitio = h => { const f = (h - DESDE) / (HASTA - DESDE); return `translate(${Math.round(48 + f * 224)}px,${Math.round(h < 18 ? 56 - Math.sin(Math.PI * (h - DESDE) / 12) * 33 : 25)}px)`; };
  const colina = (r, y) => `<path d="M0 ${y}Q80 ${y - 16} 170 ${y - 2}T320 ${y - 6}V90H0z" fill="${SUELO[r][0]}"/><path d="M0 ${y + 10}Q120 ${y - 2} 320 ${y + 10}V90H0z" fill="${SUELO[r][1]}"/>`;
  const reloj = () => { const h = hora(), r = rato(h); return `<div class="avd avx av-${r}" data-on="${on()}"><div class="avc"><svg viewBox="0 0 320 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${["m", "t", "n"].map(k => `<g class="avk avk-${k}">${CIELO[k]}</g>`).join("")}<g class="avs" style="transform:${sitio(h)}"><g class="avk avk-d">${SOL}</g><g class="avk avk-n">${LUNA}</g></g>${["d", "n"].map(k => `<g class="avk avk-${k}">${colina(k === "n" ? "n" : "m", 60)}</g>`).join("")}</svg><input type="range" id="avr" min="${DESDE}" max="${HASTA}" step="1" value="${h}" aria-label="Hora del aviso" aria-valuetext="${dice(h)}"></div>
    <div class="avp">${[[-1, "M6 12h12", "antes"], 0, [1, "M6 12h12M12 6v12", "después"]].map(x => x ? `<button data-a="lavhor" data-v="${x[0]}" aria-label="Una hora ${x[2]}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="${x[1]}"/></svg></button>` : `<strong aria-live="polite">${dice(h)}</strong>`).join("")}</div></div>`; };
  // Los avisos que salen de esa hora: tres casillas siempre, y la cuarta y la quinta solo cuando el cálculo las pide
  // El dibujo mide 100 x 32, pero el cielo y el suelo siguen hacia los lados: así llena igual una casilla angosta y una ancha
  const MINI = { m: `<path d="M-100-40H200V100H-100z" fill="#FFD28A"/><g transform="translate(50 32)">${SOL}</g><path d="M-100 30Q-50 37 0 33.5T100 32T200 34V100H-100z" fill="#3E9B57"/>`, t: `<path d="M-100-40H200V100H-100z" fill="#6CC6F5"/><g transform="translate(56 21)">${SOL}</g><path d="M14 40a8 8 0 0 1 8-8 11 11 0 0 1 21-1 9 9 0 0 1 3 15H20a8 8 0 0 1-6-6z" fill="#fff"/><path d="M106 24a5 5 0 0 1 5-5 7 7 0 0 1 13-1 6 6 0 0 1 1 10h-14a5 5 0 0 1-5-4z" fill="#fff" opacity=".8"/>`, n: `<path d="M-100-40H200V100H-100z" fill="#141A40"/><g fill="#fff"><circle cx="18" cy="13" r="2"/><circle cx="32" cy="29" r="1.5"/><circle cx="82" cy="12" r="1.6"/><circle cx="76" cy="32" r="1.5"/><circle cx="-12" cy="28" r="1.7"/><circle cx="112" cy="25" r="2"/></g><g transform="translate(51 23) scale(.86)">${LUNA}</g>` };
  const QUE = ["Tu hora", "Si se te olvida", "Por si acaso", "Si aún te falta"], ETI = (L, i) => !L[i] ? "No hace falta" : i === L.length - 1 ? "Antes de dormir" : QUE[i], HOR = h => h ? dice(h) : "—";
  const casa = (L, i) => `<div class="avd av-${rato(L[i] || DORMIR)}" data-on="${on() && L[i] > 0}"><svg viewBox="0 6 100 32" aria-hidden="true">${["m", "t", "n"].map(k => `<g class="avk avk-${k}">${MINI[k]}</g>`).join("")}</svg><strong>${HOR(L[i])}</strong><p>${ETI(L, i)}</p></div>`, casas = () => { const L = plan(); return `<div class="avg"><div class="avgr" data-n="${L.length}">${L.map((_, i) => casa(L, i)).join("")}</div></div>`; };
  // Al cambiar cuántas son, las que ya estaban caminan a su sitio nuevo, la que entra aparece con un rebote y la que sobra se encoge. La de antes de dormir es siempre la última
  const quieto = matchMedia("(prefers-reduced-motion:reduce)"), reparte = L => { const g = document.querySelector("#sheet .avgr"), n = g && g.children.length; if (!g || n === L.length) return;
    const pie = g.parentNode.nextElementSibling, ve = !quieto.matches && !!g.animate, R = e => e.getBoundingClientRect(), viejas = [...g.children].map(e => [e, R(e)]), caja = R(g), alto = R(pie).bottom - caja.top, fin = g.lastElementChild, O = { duration: 340, easing: "cubic-bezier(.3,1.35,.5,1)" };
    while (g.children.length > L.length) { const e = fin.previousElementSibling, r = R(e); e.remove(); if (ve) { const f = e.cloneNode(true); f.className += " avf"; f.setAttribute("aria-hidden", "true"); f.style.cssText = `left:${r.left - caja.left}px;top:${r.top - caja.top}px;width:${r.width}px;height:${r.height}px`; g.after(f); f.animate([{ scale: 1, opacity: 1 }, { scale: .4, opacity: 0 }], { duration: 200, easing: "ease-in", fill: "forwards" }).onfinish = () => f.remove(); } }
    const van = []; while (g.children.length < L.length) { fin.insertAdjacentHTML("beforebegin", casa(L, g.children.length - 1)); van.push(fin.previousElementSibling); }
    g.dataset.n = L.length; SND[van.length ? "pop" : "corcho"]();
    pie.style.paddingBottom = ""; const sobra = alto - (R(pie).bottom - R(g).top); if (sobra > 0) pie.style.paddingBottom = `${sobra}px`; // la ventana nunca se achica bajo el dedo: los botones de la hora se quedan quietos
    if (!ve) return;
    for (const [e, a] of viejas) { if (!e.isConnected) continue; const b = R(e), x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top - b.top; if (Math.hypot(x, y) > 1) e.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], O); }
    van.forEach((e, i) => e.animate([{ scale: .5, opacity: 0 }, { scale: 1, opacity: 1 }], { ...O, delay: 90 + i * 80, fill: "backwards" })); pie.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 170, fill: "backwards" }); };
  // La campana de la ventana "¡Te toca!", los interruptores, la hora y sus avisos muestran siempre cómo están
  const mueve = (e, t) => { if (!e || e.textContent === t) return; e.textContent = t; e.classList.remove("va"); void e.offsetWidth; e.classList.add("va"); };
  const pinta = () => { const h = hora(), L = plan(), viste = (e, x) => { e.className = e.className.replace(/av-\w/, "av-" + rato(x || DORMIR)); e.dataset.on = on() && x > 0; mueve(e.querySelector("strong"), HOR(x)); }, x = document.querySelector(".avx"); reparte(L); document.querySelectorAll(".avgr>.avd").forEach((e, i) => { viste(e, L[i]); mueve(e.querySelector("p"), ETI(L, i)); }); if (x) { viste(x, h); x.querySelector(".avs").style.transform = sitio(h); const r = x.querySelector("input"); r.value = h; r.setAttribute("aria-valuetext", dice(h)); }
    const m = document.querySelector("#sheet .avm"); if (m && m.dataset.j !== RETO.primero()) { m.outerHTML = RETO.muestra(); document.querySelector("#sheet .avm").classList.add("va"); }
    document.querySelectorAll("[data-avc]").forEach(e => { e.textContent = e.dataset.avc === "hora" ? dice(h).replace(/^\d+/, "$&:00") : e.dataset.avc === "como" ? como(e.dataset.j) : NOTA(); }); botones(); DOS(); };
  const NOTA = () => RETO.alguno() ? "Tú eliges la primera. Las otras solo salen si aún te falta un reto y queda buen rato del día." : "No elegiste ningún juego, así que no te recuerdo nada.";
  const botones = () => document.querySelectorAll("[data-a=lavisa],.rcm").forEach(b => { if (b.matches(".rcm") && on() && b.getAttribute("aria-pressed") === "false") b.classList.add("campa"); b.setAttribute("aria-pressed", b.dataset.v ? String(on() === (b.dataset.v === "true")) : String(on())); }), DOS = () => { document.querySelectorAll("[data-a=lavabr]").forEach(b => b.setAttribute("aria-pressed", ventana() === (b.dataset.v === "true"))); document.querySelectorAll("[data-a=lavjue]").forEach(b => { const v = b.dataset.v, j = v.replace(/[+-]$/, ""); b.setAttribute("aria-pressed", v === j ? RETO.sigo(j) : si(j) === v.endsWith("+")); }); };
  // La campana del inicio: enseña cómo se ve y deja encenderla o apagarla
  A.lavcam = () => open("avcam", "Notificaciones", `${RETO.muestra(dice(hora()).replace(/^\d+/, "$&:00"))}${[["Notificación si me falta un reto", "lavisa", on()], ["Ventana al abrir Te Toca", "lavabr", ventana()]].map(([t, a, q]) => `<div class="lrq"><span>${t}</span><div class="seg">${[[true, "Sí"], [false, "No"]].map(([v, x]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${q === v}">${x}</button>`).join("")}</div></div>`).join("")}<h3 class="avq">¿De qué juegos?</h3><div class="avjs">${RETO.fichas()}</div><h3 class="avq">¿A qué hora te aviso?</h3>${reloj()}${casas()}<p class="avt" data-avc="nota">${NOTA()}</p>`);
  // Se tocó la notificación: directo al reto, sin perder una partida que esté a medias
  const lleva = j => { if (!["escalera", "seis", "sudoku", "sopa", "nono", "conecta"].includes(j)) return; if (quieta(S.scr) || S.scr === "gfin" || S.scr === "gmesa" && S.gm && S.gm.cfg.dia) { if (document.querySelector("#sheet:not([hidden])")) close(); return A.gdia(j); }
    open("avmed", "Tienes una partida a medias", `<p>Tu reto de hoy te espera hasta la medianoche.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="close">Seguir con mi partida</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" ${S.scr === "rroom" ? 'aria-disabled="true"' : ""} data-a="lavdej" data-v="${j}">${S.scr === "rroom" ? "Primero sal de la sala" : "Dejarla e ir al reto"}</button></div>`); };
  A.lavdej = j => { if (S.scr === "rroom") return toast("Sal de la sala cuando terminen y te llevo al reto"); close(); A.home(); A.gdia(j); };
  if (SW) SW.addEventListener("message", e => { if (e.data && e.data.va) lleva(e.data.va); });
  // "Hoy no" desde la notificación
  const deja = async () => { try { const c = await caches.open("tt-aviso"), r = await c.match("no"); if (r && await r.text() === RETO.dia()) { S.set.recno = RETO.dia(); save(); } } catch {} };
  return { on, alDia, deja, lleva, pinta, cuando, si, como };
};

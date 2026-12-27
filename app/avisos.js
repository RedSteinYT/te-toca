"use strict";
// La notificación del reto del día. El permiso es de esta página; el servidor de avisos (carpeta avisos) solo sabe a qué dirección avisar.
// El dibujo y el texto los pone sw.js con lo que esta página le deja anotado en "tt-aviso": así la racha nunca sale del celular.
window.TTAVI = K => {
  const { S, A, SW, MANZ, INST, RETO, open, close, toast, save, keep, go, quieta, SND, INK, enSala } = K, URL_ = window.TT_AVISOS, zona = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Lima";
  const hay = !!(SW && URL_ && "PushManager" in window && "Notification" in window), on = () => !!S.set.avisa && hay && Notification.permission === "granted";
  // Lo que sw.js necesita saber para dibujar el aviso, aunque la app esté cerrada
  const anota = async () => { if (!window.caches || !SW) return; try { const c = await caches.open("tt-aviso"); await c.put("racha", new Response(JSON.stringify(RETO.resumen()))); } catch {} };
  const pide = (q, o) => fetch(`${URL_}/${q}`, o ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(o) } : { cache: "no-store" }).then(async r => { if (!r.ok) throw Object.assign(new Error(q), { n: r.status }); return r.json(); });
  const bytes = t => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const corta = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("lento")), 15000))]);
  const buzon = async nuevo => { const r = await corta(SW.ready); let s = await r.pushManager.getSubscription(); if (s || !nuevo) return s; const { k } = await corta(pide("clave")); return corta(r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(k) })); };
  // Al día con el servidor: una vez por día, y cada vez que cambia si falta algún reto
  // ya: la app cree que sigue anotada. Si el servidor dice que no la tiene, el buzón de antes murió y hay que pedir otro
  const otro = async () => { const s = await buzon(false); if (s) await s.unsubscribe(); return buzon(true); };
  let va = null; const sincroniza = (hola) => va = (va || Promise.resolve()).catch(() => {}).then(async () => {
    let s = await buzon(true); const z = zona(), hecho = !RETO.falta(1), a = S.avi || {}, d = RETO.dia(), f = s => [s.endpoint, z, d, hecho].join("|"); if (!hola && a.f === f(s)) return;
    const envia = ya => corta(pide("anota", { s: s.toJSON(), z, hecho, ...(hola ? { hola: true } : {}), ...(ya ? { ya: true } : {}), ...(a.z && a.z !== z || a.s && a.s.endpoint !== s.endpoint ? { antes: { s: a.s || s.toJSON(), z: a.z || z } } : {}) }));
    let r; try { r = await envia(!hola && !!a.s && a.s.endpoint === s.endpoint); } catch (e) { if (!hola || e.n !== 410) throw e; toast("Ya casi…"); s = await otro(); r = await envia(); } // un buzón recién creado a veces nace muerto: se pide otro sin molestar
    if (r.otra) { s = await otro(); await envia(); }
    S.avi = { f: f(s), z, s: s.toJSON() }; save();
  });
  // Si ya cumplió, la notificación que quedó arriba se va sola
  const limpia = async () => { try { const r = await SW.getRegistration(); (await r.getNotifications({ tag: "reto" })).forEach(n => n.close()); } catch {} };
  const alDia = () => { anota(); if (SW && !RETO.falta(1)) limpia(); if (S.set.avisa && hay && Notification.permission !== "granted" && Notification.permission !== "default") { S.set.avisa = false; save(); } if (on() && navigator.onLine !== false) sincroniza().catch(() => {}); };
  addEventListener("online", alDia); document.addEventListener("visibilitychange", () => { if (!document.hidden) alDia(); });
  let pidiendo = false; const prende = async () => {
    if (!SW || !URL_) return toast("Las notificaciones funcionan en la página de Te Toca, no en este link", 1);
    if (MANZ && !INST) { toast("En iPhone, primero agrega Te Toca a tu inicio y ábrelo desde su ícono", 1); return A.insta(); }
    if (!hay) return toast("Este navegador no puede mostrar notificaciones. Prueba con Chrome", 1);
    if (Notification.permission === "denied") return open("avno", "Están bloqueadas", `<p>Tu celular tiene bloqueadas las notificaciones de Te Toca. Para permitirlas:</p><section class="ips"><ol>${(MANZ ? ["Abre <b>Ajustes</b> y entra a <b>Notificaciones</b>", "Busca <b>Te Toca</b>", "Enciende <b>Permitir notificaciones</b>"] : ["Mantén el dedo sobre el ícono de <b>Te Toca</b>, o abre el menú de Chrome si juegas desde ahí", "Entra a <b>Información</b> o <b>Configuración del sitio</b>", "En <b>Notificaciones</b>, elige <b>Permitir</b>"]).map((t, i) => `<li><b>${i + 1}</b><span>${t}</span></li>`).join("")}</ol></section><button class="btn ink" style="margin-top:18px" data-a="close">Entendido</button>`);
    if (navigator.onLine === false) return toast("Para activarlas necesitas internet un momento", 1);
    if (pidiendo) return; pidiendo = true; try {
      if (await Notification.requestPermission() !== "granted") return toast("Sin ese permiso no te puedo avisar. Puedes intentarlo cuando quieras", 1);
      toast("Activando…"); S.set.avisa = true; await anota(); await sincroniza(true); save(); keep(); pinta(); SND.acierta(); toast("Listo: te aviso a las 7 p. m. si te falta un reto");
    } catch (e) { S.set.avisa = false; S.avi = null; save(); keep(); pinta(); buzon(false).then(s => s && s.unsubscribe()).catch(() => {}); // el próximo intento empieza limpio
      toast(navigator.onLine === false || e.message === "Failed to fetch" ? "Se cortó el internet. Prueba otra vez" : "No se pudieron activar. Prueba en un momento", 1); } finally { pidiendo = false; }
  };
  const apaga = async () => { S.set.avisa = false; const a = S.avi; S.avi = null; save(); keep(); pinta(); toast("Listo: ya no te envío notificaciones"); try { const s = await buzon(false); if (s) { await pide("borra", { s: s.toJSON(), z: a && a.z || zona() }).catch(() => {}); await s.unsubscribe(); } } catch {} };
  A.lavisa = v => (v == null ? !on() : v === "true") ? on() ? toast("Ya están encendidas: te aviso a las 7 p. m. si te falta un reto") : prende() : S.set.avisa ? apaga() : toast("Están apagadas");
  // La campana de la ventana "¡Te toca!" y el interruptor de los ajustes muestran siempre cómo están
  const pinta = () => document.querySelectorAll("[data-a=lavisa],.rcm").forEach(b => { if (b.matches(".rcm") && on() && b.getAttribute("aria-pressed") === "false") b.classList.add("sue"); b.setAttribute("aria-pressed", b.dataset.v ? String(on() === (b.dataset.v === "true")) : String(on())); });
  // La campana del inicio: enseña cómo se ve y deja encenderla o apagarla
  A.lavcam = () => open("avcam", "Notificaciones", `${RETO.muestra()}<p class="avt">Te llega a las 7 p. m., y solo si ese día te falta el reto de Escalera o el de Seis intentos.</p><div class="lrq"><span>Avisarme a las 7 p. m.</span><div class="seg">${[[true, "Sí"], [false, "No"]].map(([v, t]) => `<button data-a="lavisa" data-v="${v}" aria-pressed="${on() === v}">${t}</button>`).join("")}</div></div>`);
  // Se tocó la notificación: directo al reto, sin perder una partida que esté a medias
  const lleva = j => { if (!["escalera", "seis"].includes(j)) return; if (quieta(S.scr) || S.scr === "gfin" || S.scr === "gmesa" && S.gm && S.gm.cfg.dia) { if (document.querySelector("#sheet:not([hidden])")) close(); return A.gdia(j); }
    open("avmed", "Tienes una partida a medias", `<p>Tu reto de hoy te espera hasta la medianoche.</p><div style="display:grid;gap:16px;margin-top:16px"><button class="btn" data-a="close">Seguir con mi partida</button><button class="btn white" style="box-shadow:inset 0 0 0 3px ${INK}" ${S.scr === "rroom" ? 'aria-disabled="true"' : ""} data-a="lavdej" data-v="${j}">${S.scr === "rroom" ? "Primero sal de la sala" : "Dejarla e ir al reto"}</button></div>`); };
  A.lavdej = j => { if (S.scr === "rroom") return toast("Sal de la sala cuando terminen y te llevo al reto"); close(); A.home(); A.gdia(j); };
  if (SW) SW.addEventListener("message", e => { if (e.data && e.data.va) lleva(e.data.va); });
  // "Hoy no" desde la notificación
  const deja = async () => { try { const c = await caches.open("tt-aviso"), r = await c.match("no"); if (r && await r.text() === RETO.dia()) { S.set.recno = RETO.dia(); save(); } } catch {} };
  return { on, alDia, deja, lleva, pinta };
};

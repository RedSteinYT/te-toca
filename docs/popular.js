"use strict";
// Respuesta popular: las preguntas y lo que se ve. Las reglas están en motores.js y las palabras en palabrero.js
// Una pregunta sirve si tiene muchas respuestas posibles de una sola palabra, ninguna es obvia y no habla de nadie de la mesa. Si es fácil responderla con nombres propios o con dos palabras, no va
const POPU = `
Algo que siempre se pierde en casa
Algo que hace ruido de noche
Una razón para llegar tarde
Algo que llevas a la playa y no usas
Algo que da vergüenza que te vean comprando
Algo que nunca falta en una fiesta
Algo que se rompe muy fácil
Algo que huele mejor de lo que sabe
Algo que sabe mejor al día siguiente
Algo que se presta y no vuelve
Algo que te despierta de golpe
Algo que revisas dos veces antes de salir
Algo que está en todas las cocinas
Algo que se guarda por si acaso
Algo que se hace más lento cuando hay apuro
Algo que se enfría muy rápido
Algo que siempre está sucio
Algo que nadie quiere lavar
Algo que se acaba cuando más lo necesitas
Algo que se compra y casi no se usa
Algo que mejora con los años
Algo que empeora con los años
Algo que da más miedo de noche
Algo que se hace a escondidas
Algo que se rompe y no se puede arreglar
Algo que todos dicen que harán en enero
Algo que se deja para mañana
Algo que se come con las manos
Algo que siempre se le cae a la gente
Algo que se esconde de los niños
Algo que se esconde de los papás
Algo que pesa más de lo que parece
Algo que cabe en un bolsillo
Algo que llevas siempre contigo
Algo que no puede faltar en una mochila
Algo que encuentras debajo de la cama
Algo que encuentras detrás del sillón
Algo que hay en todas las carteras
Algo que se pega y no sale
Algo que mancha para siempre
Algo que es mejor frío
Algo que es mejor caliente
Algo que se comparte de mala gana
Algo que no se le dice a la suegra
Algo que se dice solo para quedar bien
Algo que hace llorar a un adulto
Algo que hace reír a un bebé
Algo que se hereda
Algo que se colecciona
Algo que se regala cuando no sabes qué regalar
Un mal regalo de cumpleaños
Un buen regalo para una abuelita
Un regalo que nadie espera
Algo que piden los niños en Navidad
Algo que se come en Navidad
Algo que se hace antes de las doce en Año Nuevo
Un deseo para Año Nuevo
Algo que se promete y no se cumple
Algo que sobra después de una fiesta
Algo que arruina una fiesta
Alguien que siempre llega tarde a una reunión
Un familiar que siempre cuenta chistes
Alguien que no quieres encontrarte en la calle
Alguien que sabe todos los chismes
Alguien que trabaja de noche
Alguien que siempre está de mal humor
Alguien a quien llamas en una emergencia
Alguien con mucha paciencia
Un trabajo que cansa mucho
Un trabajo que da miedo
Un trabajo muy aburrido
Un trabajo divertido
Un trabajo en el que te ensucias
Un trabajo en el que se habla mucho
Un trabajo que los niños quieren tener
Un animal que da risa
Un animal que da miedo aunque sea chiquito
Un animal que no quisieras en tu cama
Un animal que sería un buen jefe
Un animal que ronca
Un animal con mala fama
Un animal muy flojo
Un animal que parece enojado
Un animal que sería mala mascota
Un animal que sabe guardar secretos
Un animal que ganaría un concurso de baile
Un animal elegante
Un animal que huele mal
Un animal al que le envidias la vida
Un lugar donde no se puede gritar
Un lugar donde siempre hay cola
Un lugar donde te quedas dormido
Un lugar donde se pierde la gente
Un lugar al que nadie quiere ir solo
Un lugar donde hace demasiado frío
Un lugar que huele rico
Un lugar que huele feo
Un lugar donde todos miran el celular
Un lugar para esconder un regalo
Un lugar para esconderse en casa
Un lugar donde siempre hay moscas
Un lugar donde se hacen amigos
Un lugar para una primera cita
El peor lugar para una primera cita
Un lugar donde te da hambre
Un lugar donde siempre hay música
Un lugar donde se camina despacio
La parte de la casa más peleada
La parte del cuerpo que más duele golpearse
La parte del cuerpo que más se cuida
La parte del cuerpo que primero se cansa
Una comida que se pide cuando nadie quiere cocinar
Una comida que mancha la ropa
Una comida que los niños no quieren
Una comida que todos dicen que saben hacer
Una comida difícil de comer con elegancia
Una comida que da sueño
Una comida para el frío
Una comida que no combina con nada
Una comida que siempre se quema
Una comida que se come en el cine
Una comida para llevar de viaje
Una fruta difícil de comer
Una fruta que siempre sobra
Una fruta elegante
Una fruta que parece verdura
Una verdura que nadie extraña
Un sabor de helado
El peor sabor de helado
Algo que le pones a todo
Algo que se come sin hambre
Algo que se come a medianoche
Algo dulce
Algo picante
Algo crocante
Algo resbaloso
Algo pegajoso
Algo peludo
Algo redondo
Algo invisible
Algo que brilla
Algo que flota
Algo que se infla
Algo que gira
Algo que se estira
Algo con botones
Algo con ruedas
Algo con dientes
Algo con alas
Algo con patas que no camina
Algo con hojas
Algo que vuela y no es un pájaro
Algo que corre y no tiene piernas
Algo amarillo
Algo verde que no es una planta
Algo rojo que no se come
Algo azul que no es el mar
Algo negro
Algo blanco que no es la nieve
Algo muy lento
Algo muy ruidoso
Algo muy caro que no vale la pena
Algo barato que hace feliz
Algo que usan los ricos
Algo que comprarías si ganaras la lotería
Algo que hacías de niño y ya no
Algo que se aprende tarde
Algo que no enseñan en el colegio
Una materia que casi nadie extraña
Algo que se hace en clase cuando nadie mira
Una excusa por no hacer la tarea
Una excusa para no ir a una reunión
Una excusa para no contestar el teléfono
Una excusa para irse temprano
Algo que se dice cuando te golpeas el dedo chiquito
Lo primero que haces al despertar
Lo último que haces antes de dormir
Lo primero que salvarías si se inunda la casa
Lo primero que ves en una persona
Lo primero que se acaba en un viaje
Algo que se olvida al hacer la maleta
Algo que llevarías a una isla desierta
Algo que no llevarías a una isla desierta
Algo que se hace en un viaje largo
Algo que se pierde en los viajes
Algo que molesta en el transporte público
Algo que molesta en el cine
Algo que molesta de los vecinos
Algo que molesta a la hora de dormir
Algo que da cosquillas
Algo que da sueño
Algo que da sed
Algo que da envidia
Algo que da alergia
Algo que quita el hambre
Algo que quita el sueño
Algo que quita el hipo
Algo que se hace cuando se va la luz
Algo que se hace cuando se va el internet
Algo que se hace cuando llueve
Algo que se hace un domingo
Algo que se hace en silencio
Algo que se hace con los ojos cerrados
Algo que se hace en la ducha
Algo que se hace mejor entre dos
Algo que se hace solo una vez
Algo que cuesta hacer un lunes
Algo que todos hacen y nadie admite
Algo que hacen los gatos sin pedir permiso
Algo que esconden los perros
Algo que se persigue
Algo que se atrapa
Algo que se cierra con llave
Algo que se abre con cuidado
Algo que se dobla
Algo que se rasca
Algo que se sopla
Algo que se muerde
Algo que se cruza
Algo que se corta
Algo que se cae solo
Algo que sube y nunca baja
Algo que cuelga
Algo que se enreda
Algo que se derrite
Algo que se cuenta
Algo que se jura
Algo que se roban en los hoteles
Algo que siempre hay en un hospital
Algo que siempre hay en una oficina
Algo que siempre hay en un mercado
Algo que siempre hay en un circo
Algo que siempre hay en un castillo
Algo que siempre hay en la casa de los abuelos
Algo que lleva un mago
Algo que lleva un pirata
Algo que lleva un turista
Algo que lleva un bombero
Algo que usa un detective
Algo que esconde una bruja
Algo que asusta a un fantasma
Algo que extrañaría un astronauta
Algo que nunca haría un gato
Algo que un robot no puede hacer
Algo que un extraterrestre no entendería
Un superpoder
Un superpoder inútil
Un invento que cambió el mundo
Un invento que falta
Un ruido que relaja
Un ruido que desespera
Un olor que recuerda a la infancia
Un olor que nadie aguanta
Un color para pintar un carro
Un color triste
Un color para una boda
Un día de la semana aburrido
Un mes que se pasa rápido
Un instrumento que molesta a los vecinos
Un instrumento fácil de cargar
Un baile
Un deporte que da sueño ver
Un deporte peligroso
Un deporte para gente tranquila
Un juego que termina en pelea
Un mueble incómodo
Un aparato que siempre falla
Una prenda que siempre se pierde
Una prenda que incomoda
Una prenda que nadie plancha
Una prenda que abriga mucho
Un disfraz fácil
Un personaje de cuento
Un villano clásico
Una enfermedad que inventas para faltar
Una palabra que dicen mucho las mamás
Una palabra que dicen mucho los papás
Una palabra que dicen mucho los niños
Una palabra de amor
Una palabra que suena rara
Una palabra para describir a un gato
Una palabra para describir un lunes
Una palabra para describir la playa
Una palabra para describir una boda
Una cualidad de un buen amigo
Un defecto que se perdona
Un defecto difícil de aguantar
Un miedo común
Un mal hábito
Un secreto que todos saben
Algo que hace un vecino a las seis de la mañana
Algo que se grita en un estadio
Algo que se grita en una montaña rusa
Algo que se aplaude
Algo que se hace con música
Algo que se hace con las manos cuando hay nervios
Algo que no se debe hacer en un ascensor
Algo que no se debe hacer en una boda
Algo que no se debe mezclar
Algo que no se debe tocar
Algo que no se debe despertar
Algo que siempre tiene una tía en su casa
Algo que siempre lleva una mamá en su bolso
Algo que un papá arregla con cinta
Algo que un abuelo repite`.trim().split("\n");
window.TTPOP = K => {
  const { AN, $, app, S, A, RS, RE, T, I, IC, HAT, AV, INK, RED, SUN, MINT, BLUE, GREEN, P, esc, rcget, rcara, save, keep, open, shutSheet, ropt, rbarra, toast, SND, buzz, ly, lightBg, sheet, alta, J, D, gm, vista, mover, tit, panel, V, Q, E, todas, NOM, pl, cap, ORO, bt, uev, miro, az, formas } = K;
  const { limpia } = MO.U, LIMA = "#B4E24F", aqui = () => S.scr === "rroom" ? [RS.d.b, { yo: RS.d.yo, d: RS.d }] : vista();
  Object.assign(RE, { vacia: "Escribe una palabra", unapalabra: "Una sola palabra", yavotado: "Eso ya lo votaron en esta pregunta", yavoto: "Ya votaste" });
  HAT.popular = `<path d="M31-24H89Q103-24 103-10V10Q103 24 89 24H71L60 39 49 24H31Q17 24 17 10V-10Q17-24 31-24z" fill="#D93A30" stroke="#1F2A6B" stroke-width="3" stroke-linejoin="round"/><path d="M60 17C45 7 41 1 41-6a9.500 9.500 0 0 1 19-3 9.500 9.500 0 0 1 19 3c0 7-4 13-19 23z" fill="#fff"/>`;
  const LAPIZ = "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3", UNE = "M8 7l-5 5 5 5M16 7l5 5-5 5M9 12h6";

  /* ---------- piezas ---------- */
  // La fila de gente. En la pregunta dice quién ya respondió; en los resultados, cuántos puntos lleva
  const fila = (v, x) => { const mu = v.fase !== "escribe" && v.fase !== "listos"; return `<div class="ppx ${v.orden.length > 6 ? "mu" : ""}">${v.orden.map(i => { const ya = v.ya.includes(i), ls = v.fase === "muestra" && v.li.includes(i); return `<div data-q="${i}" class="${mu || ya ? "ya" : ""} ${x.yo === i && !x.uno ? "yo" : ""}"><i>${rcara(i, mu || ya ? "yay" : "side", { cls: "av" })}${mu ? ls ? `<u>${I(IC.ok, 13, "#fff")}</u>` : "" : ya ? `<u>${I(IC.ok, 13, "#fff")}</u>` : `<u class="es">${I(LAPIZ, 13, INK)}</u>`}</i><b>${Q(i, x)}</b>${mu ? `<em>${v.pt[i]}</em>` : ""}</div>`; }).join("")}</div>`; };
  const globo = (v, cls = "") => `<div class="ppq ${cls}"><p>${esc(v.q)}</p>${cls ? "" : T(BLUE, "side")}</div>`;
  const casi = (a, b) => { const [p, q] = [a, b].map(w => MO.U.llana(w)).sort((x, y) => x.length - y.length); return q === p || q === p + "s" || q === p + "es" || p.endsWith("z") && q === p.slice(0, -1) + "ces"; }; // solo cambia la tilde o el plural
  const carta = (g, v, x) => { const n = g.ids.length, otros = g.v.slice(1).filter((w, i) => !g.v.slice(0, i + 1).some(q => casi(q, w))); return `<div class="ppg ${n > 1 ? "va" : ""} ${v.gr[0] === g && n > 1 ? "top" : ""} ${v.vo && [v.vo.x, v.vo.y].includes(g.k) ? "pvo" : ""}" data-g="${g.k}" data-fl="pg${g.k}"><span class="ppc" style="--n:${Math.min(3, n)}">${g.ids.slice(0, 3).map(i => rcara(i, n > 1 ? "yay" : "side", { cls: "av" })).join("")}</span><div><b>${esc(cap(g.v[0]))}</b>${otros.length ? `<em>y ${esc(ly(otros))}</em>` : ""}<span>${ly(g.ids.map(i => i === x.yo && !x.uno ? "tú" : NOM(i))).replace(/^tú/, "Tú")}</span></div><strong>${n > 1 ? "+" + (n - 1) : 0}</strong></div>`; };

  /* ---------- escribir: si la palabra no existe, pregunta qué quiso decir ---------- */
  const caja = (v, x) => { const d = D.du; return `<form class="field" data-f="popu"><input id="rgu" maxlength="24" value="${esc(D.pt || "")}" placeholder="Una palabra" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Tu respuesta"><button class="btn">Enviar</button></form><div class="ppd" role="status">${!d ? `<p>Piensa en lo que pondrían los demás.</p><button class="link" data-a="ppaso">No se me ocurre nada</button>` : `<p><b>${d.s.length ? "¿Quisiste decir…?" : `No encuentro “${esc(d.t)}”`}</b></p><div>${d.s.map(w => `<button class="btn sun sm" data-a="psi" data-v="${esc(w)}">${esc(cap(w))}</button>`).join("")}<button class="btn white sm" data-a="psi" data-v="${esc(d.t)}">${d.s.length ? `Así: ${esc(d.t)}` : "Enviarla así"}</button></div>`}</div>`; };
  const manda = t => { D.du = null; D.pt = ""; D.cam = 0; const e = $("#rgu"); if (e) { e.value = ""; e.blur(); } mover(t ? { a: "puso", t } : { a: "paso" }); };
  formas.popu = f => { const e = $("#rgu", f), t = limpia(e.value), no = m => { toast(m, 1); SND.nop(); AN.tiembla(".ppf .field", 0, 8, 340); }; if (!t) return no("Escribe una palabra"); if (/ /.test(t)) return no("Una sola palabra"); D.pt = t; const w = PALA.conN(t) ? null : PALA.hay(t); if (w) return manda(w); D.du = { t, s: PALA.sug(t) }; SND.aviso(); keep(); AN.mueve(".ppd", [{ translate: "0 12px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { d: 200, e: AN.SALE, libre: 1 }); };
  document.addEventListener("input", e => { if (e.target.id === "rgu" && e.target.closest("[data-f=popu]")) { D.pt = e.target.value; if (D.du) { D.du = null; const q = $(".ppd"); if (q) q.innerHTML = `<p>Piensa en lo que pondrían los demás.</p><button class="link" data-a="ppaso">No se me ocurre nada</button>`; } } });
  A.psi = w => manda(w); A.ppaso = () => manda(null); A.pcam = () => { const [v] = aqui(); D.cam = 1; D.pt = v.mia || ""; D.du = null; keep(); const e = $("#rgu"); if (e) { e.focus({ preventScroll: true }); e.select(); } };
  /* ---------- juntar dos respuestas que son lo mismo ---------- */
  const junta = () => { const [v] = aqui(), L = D.ju = (D.ju || []).filter(k => v.gr.some(g => g.k === k)); open("pjun", "¿Cuáles son lo mismo?", `<p>Toca dos respuestas${S.scr === "rroom" ? ". Se juntan si la mayoría dice que sí" : " que el grupo crea que son lo mismo"}.</p><div class="ppj">${v.gr.map(g => `<button data-a="pjto" data-v="${g.k}" aria-pressed="${L.includes(g.k)}">${esc(cap(g.v[0]))}</button>`).join("")}</div><button class="btn" data-a="pjok" ${L.length < 2 ? 'aria-disabled="true"' : ""}>${S.scr === "rroom" ? "Proponer" : "Juntar"}</button>`); };
  A.pjun = () => { const [v] = aqui(); if (v.fase !== "muestra") return; if (v.gr.length < 2) return toast("No hay otra respuesta para juntar", 1); D.ju = []; junta(); };
  A.pjto = k => { k = +k; D.ju = D.ju.includes(k) ? D.ju.filter(q => q !== k) : [...D.ju.slice(-1), k]; SND.n(); junta(); };
  A.pjok = () => { if (!D.ju || D.ju.length < 2) return toast("Toca dos respuestas", 1); const [x, y] = D.ju; D.ju = []; shutSheet(); mover({ a: "juntar", x, y }); };

  /* ---------- a qué hora cae cada respuesta: de la menos a la más popular ---------- */
  const crono = v => { const n = v.gr.length, p = Math.min(210, 1300 / Math.max(1, n)), top = v.gr[0] && v.gr[0].ids.length > 1; return { t: i => 160 + (n - 1 - i) * p + (i === 0 && top ? 330 : 0), fin: 160 + (n - 1) * p + (top ? 330 : 0), top }; };
  const dicho = v => { const g = v.gr[0], n = g ? g.ids.length : 0; return !g ? "Nadie respondió" : n < 2 ? "¡Nadie coincidió!" : n === v.orden.length ? "¡Todos pensaron igual!" : v.gr.filter(q => q.ids.length === n).length > 1 ? `¡Empatan ${v.gr.filter(q => q.ids.length === n).length} respuestas!` : `¡${n} pensaron lo mismo!`; };

  alta("popular", {
    n: "Respuesta popular", lema: "Piensa como los demás", bg: LIMA, fg: INK, card: [LIMA, "#86B52E", INK], hat: "popular", fig: () => T(BLUE, "yay", { hat: "popular", arms: "up" }), solo2: "Cada quien escribe en secreto y pasa el celular.", guarda: 1, sintiempo: 1, tapado: 1, minp: 3, minr: 3, lee: 60, final: 900, empieza: "Empezar", ver: "Escribir mi respuesta", tapa: "Que nadie más mire.",
    mazo: () => { PALA.lista(); const u = S.pus = S.pus || [], L = POPU.map((_, i) => i).filter(i => !u.includes(i)), M = []; while (M.length < 12) M.push(...L.splice(az(L.length), 1)); u.push(...M.slice(0, rcget("popular").n || 8)); while (u.length > POPU.length - 60) u.shift(); return M.map(i => POPU[i]); },
    conf: (c, a, mo) => ropt(a, "Preguntas", "n", c.n, [[5, 5], [8, 8], [12, 12]]) + (mo ? "" : ropt(a, "Tiempo para escribir", "s", c.s, [[30, "30 s"], [45, "45 s"], [60, "60 s"]])), res: c => `${c.n} preguntas, ${c.s} s para escribir`,
    sub: v => `Pregunta ${v.k} de ${v.tot}`, ev: v => v.fase === "escribe" ? v.ya.length ? `${v.ya.length} de ${v.orden.length} ya respondieron` : `Pregunta ${v.k} de ${v.tot}` : dicho(v),
    son(v, x) {
      const e = v.ev, yo = e.id === x.yo; if (sheet.dataset.k === "pjun" && !sheet.hidden && (v.fase !== "muestra" || e.k === "junto")) shutSheet();
      if (e.k === "pregunta") { PALA.lista(); D.du = null; D.pt = ""; D.cam = 0; SND.hoja(); E(170, "go"); } else if (e.k === "puso" || e.k === "cambio") yo ? SND.guarda() : SND.corcho(); else if (e.k === "listos") SND.aviso();
      else if (e.k === "muestra") { const c = crono(v); v.gr.forEach((g, i) => { const n = g.ids.length; if (i === 0 && c.top) return; E(c.t(i) + 120, n > 1 ? "nota" : "clac", n > 1 ? Math.min(9, n + 1) : i % 4, .8); }); if (c.top) { E(Math.max(40, c.fin - 380), "redoble", .42); E(c.fin + 90, "tachan"); const m = v.gr[0].ids.includes(x.yo) || x.uno; if (m) buzz([0, c.fin, 60, 40, 120]); } else E(c.fin + 260, "grillos"); }
      else if (e.k === "propone") { yo ? SND.n() : SND.aviso(); buzz(30); } else if (e.k === "voto") SND.tap(); else if (e.k === "junto") { SND.sello(); E(140, "acierta"); toast(`${cap(e.tx)} y ${e.ty}: lo mismo`, 1); } else if (e.k === "nojunto") { SND.nop(); toast(`${cap(e.tx)} y ${e.ty} siguen separadas`, 1); } else if (e.k === "listo") SND.tap();
    },
    mesa(v, x) {
      const mi = v.orden.includes(x.yo); if (D.pk !== v.k) { D.pk = v.k; D.du = null; D.pt = ""; D.cam = 0; }
      if (v.fase === "listos") return `<div class="turn ppl">${T(BLUE, "yay", { hat: "popular", arms: "up" })}<h1 class="big">¡Ya están todas!</h1><p class="te">Pongan el celular al centro</p></div>${panel(bt({ a: "ver" }, "Ver las respuestas"), "ppp")}`;
      if (v.fase === "escribe") {
        const es = x.uno ? v.turno === x.yo : mi && (v.mia == null || D.cam), h = !es && !mi && !x.uno ? miro(v) : es ? caja(v, x) : `<div class="ppm"><span>${v.mia ? "Tu respuesta" : "Esta vez pasas"}</span><b>${v.mia ? esc(cap(v.mia)) : "Sin respuesta"}</b></div><button class="btn white sm" data-a="pcam">${v.mia ? "Cambiar mi respuesta" : "Se me ocurrió una"}</button>`;
        return `${x.uno ? "" : `<div class="jpt">${rbarra()}<b id="rclk"></b></div>`}<div class="ppw">${globo(v)}${fila(v, x)}</div>${panel(h, "ppf ppp")}`;
      }
      const vt = v.fase === "voto", o = v.vo, ls = v.li.includes(x.yo), ult = v.k === v.tot; let h;
      if (v.fin) h = tit("¡Se acabó!", "Contando los puntos");
      else if (vt) h = `${rbarra(1)}${tit(`¿${esc(cap(o.tx))} y ${esc(o.ty)} son lo mismo?`, `${o.por === x.yo ? "Lo propusiste tú" : `Lo propuso ${NOM(o.por)}`}. Votaron ${o.n} de ${v.orden.length}`)}${mi ? `<div class="row jr2"><button class="btn ${o.yo === 1 ? "ok" : o.yo == null ? "ok" : "white"} sm" data-a="gm" data-v='{"a":"voto","s":1}' ${o.yo != null ? 'aria-disabled="true"' : ""}>${o.yo === 1 ? "Dijiste que sí" : "Sí, juntar"}</button><button class="btn ${o.yo === 0 || o.yo == null ? "" : "white"} sm" data-a="gm" data-v='{"a":"voto","s":0}' ${o.yo != null ? 'aria-disabled="true"' : ""}>${o.yo === 0 ? "Dijiste que no" : "No"}</button></div>` : ""}`;
      else h = `${x.uno ? "" : rbarra(1)}<div class="row jr2"><button class="btn white sm" data-a="pjun">${I(UNE, 22)}Juntar</button>${x.uno ? bt({ a: "seguir" }, ult ? "Ver quién ganó" : "Siguiente", "btn sm") : mi ? `<button class="btn sm" data-a="gm" data-v='{"a":"listo"}' ${ls ? 'aria-disabled="true"' : ""}>${ls ? `Listos: ${v.li.length} de ${v.orden.length}` : ult ? "Ver quién ganó" : "Siguiente"}</button>` : ""}</div>`;
      return `${globo(v, "ch")}<p class="uev ppe" role="status">${v.fin ? "&nbsp;" : dicho(v)}</p><div class="ppgs">${v.gr.map(g => carta(g, v, x)).join("")}${v.sin.length ? `<p class="pps">Sin respuesta: ${ly(v.sin.map(i => i === x.yo && !x.uno ? "tú" : NOM(i)))}</p>` : ""}</div><p class="ppk">Van así</p>${fila(v, x)}${panel(h, "ppp")}`;
    },
    tras(v, x) {
      const e = v.ev, f = $("#rgu"), habia = D.pgs || []; D.pgs = v.gr.map(g => "pg" + g.k); if (x.uno && f && x.nue !== 0 && !D.du && !D.foco) { D.foco = 1; f.focus({ preventScroll: true }); } if (v.fase !== "escribe") D.foco = 0; if (!x.nue || !AN.si()) return; const ent = (s, at, d = 260) => AN.mueve(s, [{ opacity: 0, translate: "0 16px" }, { opacity: 1, translate: "0 0" }], { d, at, e: AN.SALE, libre: 1 });
      if (e.k === "pregunta") { AN.mueve(".ppq p", [{ scale: .2, rotate: "-7deg", opacity: 0, transformOrigin: "50% 100%" }, { scale: 1.05, rotate: "1.5deg", opacity: 1, offset: .65 }, { scale: 1, rotate: "0deg" }], { d: 380, at: 90, libre: 1 }); AN.mueve(".ppq>svg", [{ translate: "0 60px", scale: ".8" }, { translate: "0 -8px", scale: "1.04", offset: .7 }, { translate: "0 0", scale: "1" }], { d: 340, libre: 1 }); v.orden.forEach((i, k) => AN.mueve(`.ppx [data-q="${i}"]`, [{ scale: .3, opacity: 0 }, { scale: 1.1, opacity: 1, offset: .7 }, { scale: 1 }], { d: 230, at: 200 + k * 35, libre: 1 })); }
      else if (e.k === "puso") { AN.brinca(`.ppx [data-q="${e.id}"] i`, 0, 12, 380); AN.mueve(`.ppx [data-q="${e.id}"] u`, [{ scale: 0, rotate: "-40deg" }, { scale: 1.4, rotate: "8deg", offset: .6 }, { scale: 1, rotate: "0deg" }], { d: 320, at: 60, libre: 1 }); if (e.id === x.yo) AN.mueve(".ppm b", [{ scale: .6, opacity: 0 }, { scale: 1.08, opacity: 1, offset: .65 }, { scale: 1 }], { d: 280, libre: 1 }); }
      else if (e.k === "listos") { AN.brinca(".ppl svg", 120, 22, 480); }
      else if (e.k === "muestra") {
        const c = crono(v), sg = k => `[data-g="${k}"]`; v.gr.forEach((g, i) => { const s = sg(g.k), at = c.t(i), n = g.ids.length; if (i === 0 && c.top) { AN.mueve(s, [{ scale: 2, opacity: 0, rotate: "-5deg" }, { scale: .95, opacity: 1, rotate: "1.5deg", offset: .5 }, { scale: 1.03, rotate: "0deg", offset: .75 }, { scale: 1 }], { d: 360, at }); AN.luego(at + 190, () => { const r = AN.rect(s); AN.chispas(r, ORO, { n: 30, r: 170 }); AN.ondas(r, "#fff", 0, 1, 1.12); }); } else AN.mueve(s, [{ opacity: 0, translate: "0 -26px", scale: .9 }, { opacity: 1, translate: "0 3px", scale: 1.02, offset: .7 }, { translate: "0 0", scale: 1 }], { d: 230, at }); if (n > 1) AN.late(`${s} strong`, at + 260, 1.35, 340); });
        AN.mueve(".ppe", [{ opacity: 0, scale: .7 }, { opacity: 1, scale: 1.08, offset: .7 }, { scale: 1 }], { d: 280, at: c.fin + 160, libre: 1 }); ent(".pps", c.fin + 200); v.orden.forEach(i => { const g = v.gr.find(q => q.ids.includes(i)), m = g ? g.ids.length - 1 : 0; if (m) { AN.sube(`.ppx [data-q="${i}"] em`, v.pt[i] - m, v.pt[i], 320, String, c.fin + 260); AN.brinca(`.ppx [data-q="${i}"]`, c.fin + 260, 10, 380); } }); AN.ocupa(c.fin + 700);
      } else if (e.k === "junto") {
        // La que desaparece viaja hasta la otra y la golpea
        const a = AN.rect(`[data-g="${e.x}"]`), se = habia.find(k => !D.pgs.includes(k)), p = se && AN.prev(se), t = p && a ? 300 : 0; AN.acomoda(0); if (t) AN.vuela({ h: p.h, de: p.r, a: { left: a.left, top: a.top, width: p.r.width, height: p.r.height }, d: t, alto: 34, giro: -3, cls: "pgv", meng: 1 }); AN.luego(t, () => AN.chispas(AN.rect(`[data-g="${e.x}"]`), ORO, { n: 18, r: 130 })); AN.mueve(`[data-g="${e.x}"]`, [{ scale: "1 1" }, { scale: "1.1 .84", offset: .2 }, { scale: ".97 1.07", offset: .55 }, { scale: "1 1" }], { d: 340, at: t, libre: 1 }); }
      else if (e.k === "propone" || e.k === "nojunto") { ent(".ppp>*", 0, 200); if (e.k === "propone") todas(".ppg.pvo").forEach((q, i) => AN.late(`[data-g="${q.dataset.g}"]`, i * 90, 1.05, 300)); } else if (e.k === "listo") AN.late(`.ppx [data-q="${e.id}"]`, 0, 1.12, 260);
    },
    det: (v, i) => pl(v.pt[i], "punto", "puntos"), orden: (v, i) => v.pt[i], fin: v => v.fin.g.length ? pl(v.pt[v.fin.g[0]], "punto", "puntos") : "Nadie coincidió en toda la partida", nadie: () => "Sin ganador",
    pie: v => v.top ? `<div class="ppr"><span>La más popular</span><b>${esc(cap(v.top.w))}</b><p>${esc(v.top.q)}</p><em>${v.top.n === v.top.de ? `La pusieron los ${v.top.n}` : `La pusieron ${v.top.n} de ${v.top.de}`}</em></div>` : "",
    des: "Si alguien pierde la conexión, puede volver y seguir; mientras tanto, queda sin respuesta.", sala: "De 3 a 12 personas, y todas escriben <b>a la vez</b>. Cuando responde la última, o se acaba el tiempo, se destapan. Para juntar dos respuestas, alguien lo propone y <b>votan</b>: el empate es no.", cel: "Sin internet. Cada quien escribe a solas y pasa el celular. Al final lo ponen al centro para ver las respuestas, y entre todos deciden si dos son lo mismo.",
    how: [[() => T(BLUE, "yay", { hat: "popular" }), "De qué trata", "Sale una pregunta con muchas respuestas posibles. No gana la mejor: gana <b>la que más gente puso</b>."], [T(SUN, "wink"), "Cómo se gana", "Escribe en secreto <b>una sola palabra</b>, pensando en lo que pondrían los demás. Ganas <b>1 punto por cada persona</b> que puso lo mismo que tú."], [`<span class="pph"><b>Lentes</b><b>Lentes</b><b>Lentes</b><b>Suegra</b></span>`, "Un ejemplo", "Si tú y dos más ponen <b>lentes</b>, cada uno gana 2 puntos. Si nadie puso lo tuyo, ganas 0."], [T(GREEN, "side"), "Qué es lo mismo", "No importan las tildes, las mayúsculas, el plural ni el diminutivo. <b>Refri</b> y <b>refrigeradora</b> también cuentan igual."], [T(RED, "side"), "Juntar", "Si dos respuestas distintas quieren decir lo mismo, el grupo puede juntarlas."], [T(MINT, "ay"), "¿Mala ortografía?", "Si la palabra no existe, el juego te propone la correcta. También puedes enviarla como la escribiste."]]
  });
  // El final muestra la respuesta más popular de la partida
  const ante = K.LL.gfin, brilla = () => { if (!AN.si() || !$(".ppr")) return; AN.mueve(".ppr", [{ opacity: 0, scale: .8, rotate: "-3deg" }, { opacity: 1, scale: 1.04, rotate: "1deg", offset: .7 }, { scale: 1, rotate: "0deg" }], { d: 360, at: 420, libre: 1 }); SND.en(620, "acierta"); };
  K.LL.gfin = () => { ante && ante(); if (gm() && gm().j === "popular") brilla(); }; const a2 = K.LL["r:popular:fin"]; K.LL["r:popular:fin"] = () => { (a2 || ante) && (a2 || ante)(); brilla(); };
};

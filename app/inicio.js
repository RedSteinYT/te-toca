"use strict";
// El inicio de los juegos: categorías con su mascota, buscador, lista completa y los tres últimos.
// Todo juego nuevo va en CATE (una categoría, por lo menos) y en ALIAS (con qué otros nombres lo busca la gente). construir.py lo revisa.
window.TTINI = K => {
  const { A, S, SCR, T, HAT, FACE, I, IC, SUIT, CARD, TJ, CONVITE, app, $, go, save, draw, esc, here, SND, AN, FE, theme, INK, RED, SUN, MINT, BLUE, GREEN } = K, NAR = "#FF9A3D", ROSA = "#F7A8C4", MORA = "#7A4BD8";
  // ---------- Las ocho mascotas ----------
  const linea = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, ojo = (x, dx, dy) => `<circle cx="${x}" cy="56" r="11" fill="#fff"/><circle cx="${x + dx}" cy="${56 + dy}" r="6" fill="#141A40"/>`, dentro = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, ""), hoja = (x, k = "") => `<svg class="${k}" viewBox="0 -8 120 144" aria-hidden="true" data-t>${x}</svg>`;
  FACE.calma = () => linea("M31 54q10 11 21 0M68 54q10 11 21 0", "#fff", 6) + linea("M51 70q9 7 18 0", "#fff"); // ojos cerrados, a gusto
  FACE.disimula = () => ojo(42, 4, -4) + ojo(78, 4, -4); // mira para otro lado
  FACE.arriba = () => ojo(42, 1, -4) + ojo(78, -1, -4) + `<path d="M51 69h18q-2 10-9 10t-9-10z" fill="#fff"/>`; // se le prendió el foco
  FACE.sopla = () => linea("M32 53q10 9 20 0", "#fff", 6) + ojo(78, 3, 0);
  HAT.audi = `<g class="mz-a"><path d="M10 50Q8-7 60-7t50 57" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><rect x="-5" y="36" width="24" height="40" rx="11" fill="${RED}"/><rect x="101" y="36" width="24" height="40" rx="11" fill="${RED}"/><rect x="12" y="42" width="8" height="28" rx="4" fill="${INK}"/><rect x="100" y="42" width="8" height="28" rx="4" fill="${INK}"/></g>`;
  HAT.cono = `<path d="M34 33L58-29Q60-34 62-29L86 33Q60 42 34 33z" fill="${BLUE}"/><path d="M47-1q13 7 26 1l5 13q-18 8-36 1zM38 23q22 9 44 0l4 10Q60 42 34 33z" fill="#fff"/><circle cx="60" cy="-31" r="9" fill="${MINT}"/>`;
  HAT.vincha = `<path d="M8 46q0-14 16-16h72q16 2 16 16z" fill="#fff"/><path d="M9 40h102" stroke="${RED}" stroke-width="5"/>`;
  HAT.abuelo = `<g fill="#fff"><circle cx="12" cy="40" r="11"/><circle cx="5" cy="54" r="10"/><circle cx="108" cy="40" r="11"/><circle cx="115" cy="54" r="10"/></g><g fill="none" stroke="${INK}" stroke-width="4.500"><circle cx="42" cy="56" r="15"/><circle cx="78" cy="56" r="15"/><path d="M57 54q3-3 6 0"/></g><g class="mz-b"><path d="M60 73q-6-6-15-4-6 2-9 9-3 4-9 3 5 11 17 10 11-1 16-9 5 8 16 9 12 1 17-10-6 1-9-3-3-7-9-9-9-2-15 4z" fill="#fff"/></g>`;
  HAT.foco = `<g class="mz-f">${linea("M27-22l-9-6M93-22l9-6M22 0H11M98 0h11M60-46v-8", SUN, 6)}</g><path d="M50 20h20v10H50z" fill="${INK}"/><path d="M60-35a24 24 0 0 0-14 43q4 4 4 12h20q0-8 4-12a24 24 0 0 0-14-43z" fill="${SUN}"/>${linea("M54 18V4l-5-6M66 18V4l5-6", "#CC9410", 3.5)}${linea("M46-18q4-8 11-9", "#fff", 4)}`;
  const pinta = (d, x, y, z, g = 0) => `<path transform="translate(${x} ${y}) rotate(${g}) scale(${z}) translate(-12 -12)" d="${d}" fill="${d === SUIT.h || d === SUIT.d ? RED : INK}"/>`, naipe = (g, d) => `<g transform="rotate(${g} 60 152)"><rect x="42" y="68" width="36" height="52" rx="7" fill="#fff" stroke="${INK}" stroke-width="3.500"/>${pinta(d, 60, 92, 1.05)}</g>`;
  const CARA = {
    solo: () => T(SUN, "calma", { hat: "audi", under: `<g class="mz-n">${linea("M121 14V-8l13-4v22", INK, 4.5)}<ellipse cx="116" cy="15" rx="6" ry="4.500" fill="${INK}"/><ellipse cx="129" cy="11" rx="6" ry="4.500" fill="${INK}"/></g>` }),
    dos: () => hoja(`<g class="mz-i"><g transform="translate(-24 38) scale(.71)">${dentro(T(SUN, "side", { arms: "wave", hat: "ceja" }))}</g></g><g class="mz-d"><g transform="translate(144 38) scale(-.71 .71)">${dentro(T(MINT, "side", { arms: "wave", hat: "ceja" }))}</g></g><g class="mz-r"><path d="M66-6L43 27h14l-6 26 26-34H62z" fill="#fff" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round"/></g>`),
    fiesta: () => T(RED, "sopla", { hat: "cono", arms: "up", under: `<g class="mz-c">${[[2, 4, BLUE, 20], [18, -20, GREEN, 60], [104, -16, "#fff", 30], [122, 10, MORA, 75], [-8, 34, "#fff", 45]].map(([x, y, c, g]) => `<rect x="${x}" y="${y}" width="9" height="14" rx="3" fill="${c}" transform="rotate(${g} ${x + 4} ${y + 7})"/>`).join("")}</g>` }).replace("</svg>", `<g class="mz-s"><path d="M62 65L22 62Q2 60-2 74t11 16 14-9-6-11" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M62 65L22 62Q2 60-2 74t11 16 14-9-6-11" fill="none" stroke="${BLUE}" stroke-width="10" stroke-dasharray="8 12"/></g><circle cx="61" cy="68" r="7" fill="${INK}"/></svg>`),
    mentir: () => T(NAR, "disimula").replace("</svg>", `<g class="mz-p"><path d="M58 65L-9 63a7 7 0 0 0-1 14l67 5a8.500 8.500 0 0 0 1-17z" fill="#D96F12"/>${linea("M6 69.500l6 .5M24 72l6 .5", "#A9520A", 3)}<path d="M-7 63Q-17 48-6 39 7 49-2 63z" fill="${GREEN}"/></g><path class="mz-g" d="M104 24q9 12 0 16-10-4 0-16z" fill="#fff"/></svg>`),
    pie: () => hoja(`<ellipse class="mz-o" cx="60" cy="131" rx="34" ry="5" fill="#141A40" opacity=".2"/><g class="mz-j">${linea("M52 104L34 114M68 104l12 14", BLUE, 12)}<path d="M37 104l-15 5q-8 4-5 12l6 5 22-12zM74 114h14q11 1 12 10H74z" fill="#fff"/>${linea("M24 125l21-12M75 124h24", INK, 4)}<g transform="translate(9 -10) scale(.85)">${dentro(T(BLUE, "yay", { hat: "vincha", arms: "up" }))}</g></g>`),
    cartas: () => T(RED, "side", { arms: "wave" }).replace("</svg>", `<g class="mz-k">${naipe(-34, SUIT.c)}${naipe(-12, SUIT.d)}${naipe(12, SUIT.s)}${naipe(34, SUIT.h)}</g></svg>`),
    mesa: () => T(ROSA, "side", { hat: "abuelo", arms: "wave" }).replace("</svg>", `<g class="mz-q"><g transform="translate(9 3)"><path d="M99 66q3-11 7-17h12q4 6 7 17z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="112" cy="37" r="11" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M103 51h18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g></g></svg>`),
    ingenio: () => T(GREEN, "arriba", { hat: "foco" })
  };
  HAT.ceja = linea("M28 41l20 7M92 41l-20 7", INK, 6);
  // ---------- Las categorías ---------- [clave, nombre, juegos, [fondo, sombra, letra], qué reúne]
  // "Para jugar solo" y "De a dos" se arman solas con la tabla de la guía (DE): un juego nuevo entra a ellas sin tocar nada aquí
  const todos = () => TJ.GRU.flatMap(g => g[2]), con = f => todos().filter(j => f(TJ.juegan(j).split("|"), j)), RET = ["escalera", "seis", "sudoku", "sopa"];
  const CATE = [
    ["solo", "Para jugar solo", () => { const L = con((q, j) => q.includes("app") || /^De 1 |^Solo/.test(q[0])); return [...L.filter(j => RET.includes(j)), ...L.filter(j => !RET.includes(j))]; }, [BLUE, "#1E3EA6", "#fff"], "Contra la app o contra tu propio récord."],
    ["dos", "De a dos", () => con(q => q[0] === "De a dos"), [RED, "#A32720", "#fff"], "Uno contra uno, sin nadie más."],
    ["fiesta", "De fiesta", () => ["charadas", "impostor", "bomba", "tabu", "probable", "trivia", "popular", "lobo", "pinta", "tele"], [SUN, "#CC9410", INK], "Para reírse en grupo desde el primer minuto."],
    ["mentir", "Mentir y sospechar", () => ["impostor", "lobo", "dados", "poker", "misterio"], ["#763ACF", "#4F2396", "#fff"], "Alguien esconde algo. ¿Quién será?"],
    ["pie", "De pie", () => ["charadas", "bomba", "tabu"], [NAR, "#C96F1B", INK], "Actuar y hablar rápido. Nadie se queda sentado."],
    ["cartas", "Cartas", () => ["poker", "burra", "locos", "bj", "pesca", "casino"], ["#0F6B4B", "#094430", "#fff"], "No hace falta baraja: la pone Te Toca."],
    ["mesa", "Clásicos de mesa", () => ["misterio", "ludo", "dados", "bingo", "cuatro", "reversi", "naval", "damas", "ajedrez", "backgammon"], ["#0B7F92", "#07525F", "#fff"], "Los de toda la vida: tablero, dados y fichas."],
    ["ingenio", "Ingenio", () => ["escalera", "seis", "sudoku", "sopa", "trivia"], [ROSA, "#C9708F", INK], "Palabras, números y preguntas para pensar."]
  ], cat = k => CATE.find(c => c[0] === k);
  // Con qué otros nombres los busca la gente. No se muestran
  const ALIAS = {
    charadas: "mimica|celular en la frente|heads up|quien soy|gestos|actuar|peliculas|guess", impostor: "espia|spyfall|undercover|among us|infiltrado|palabra secreta", bomba: "papa caliente|tic tac|explota|hot potato|rapido", tabu: "taboo|tabu|palabras prohibidas|describir", probable: "yo nunca|mas probable|mas probable que|votar|senalar|most likely", trivia: "preguntas|preguntados|trivial|quiz|cultura general|saber|conocimientos",
    popular: "100 peruanos dicen|cien peruanos dicen|100 mexicanos dijeron|family feud|encuesta|piensa igual", lobo: "hombre lobo|hombres lobo|mafia|asesino|werewolf|aldea|castronegro|pueblo duerme", pinta: "pictionary|dibujar|dibujo|dibujos|pintar|skribbl|gartic", tele: "telefono descompuesto|telefono roto|escacharrado|gartic phone|dibujar|dibujos|frases",
    escalera: "palabras|cambiar letra|doublets|weaver|cadena de palabras|letras", seis: "wordle|palabra del dia|cinco letras|5 letras|6 intentos|palabras|letras", sudoku: "numeros|logica|9x9|cuadricula", sopa: "pupiletras|buscar palabras|word search|palabras|letras",
    poker: "texas holdem|holdem|apuestas|fichas|naipes|poquer|all in", burra: "burro|as de espadas|solterona|naipes", locos: "uno|ocho locos|crazy eights|ocho loco|naipes", bj: "veintiuno|21|black jack|veintiuna|naipes", pesca: "go fish|peces|pescar|cuartetos|naipes", casino: "cassino|escoba|barrida|naipes|sumar",
    misterio: "clue|cluedo|detective|asesinato|crimen|sospechosos|culpable", ludo: "parchis|parques|parcheesi", dados: "mentiroso|dudo|cachito|perudo|liars dice|cacho", bingo: "loteria|carton|cartones|tombola", cuatro: "conecta 4|conecta cuatro|cuatro en raya|4 en raya|4 en linea|connect four", reversi: "othello|otelo", naval: "hundir la flota|barcos|battleship|submarino|barquitos", damas: "checkers|dama", ajedrez: "chess|jaque mate|rey|reina|peones", backgammon: "tablas reales|chaquete|tawla"
  };
  const NOM = j => (TJ.J[j] || K.RJ[j] || { n: { charadas: "Charadas", bomba: "Bomba", tabu: "Palabra prohibida", lobo: "Lobo" }[j] }).n;
  // ---------- El buscador: sin tildes, con errores de dedo y sin internet ----------
  const llano = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(), HUECAS = new Set("a al con de del el en juego juegos la las lo los para por un una y".split(" "));
  // cuántas letras hay que cambiar, poner, quitar o voltear para pasar de una palabra a otra
  const lejos = (a, b) => { let p = null, q = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const r = [i]; for (let k = 1; k <= b.length; k++) { r[k] = Math.min(q[k] + 1, r[k - 1] + 1, q[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); if (i > 1 && k > 1 && a[i - 1] === b[k - 2] && a[i - 2] === b[k - 1]) r[k] = Math.min(r[k], p[k - 2] + 1); } p = q; q = r; } return q[b.length]; };
  let FI = null; const fichero = () => FI = FI || todos().map(j => { const f = [[llano(NOM(j)), 3], ...(ALIAS[j] || "").split("|").filter(Boolean).map(a => [llano(a), 2]), ...CATE.filter(c => c[2]().includes(j)).map(c => [llano(c[1]), 1])]; return { j, f, w: f.flatMap(([t, p]) => t.split(" ").map(x => [x, p])) }; });
  const vale = (t, [w, p], dedo) => w === t ? p + .5 : w.startsWith(t) ? p : t.length > 2 && w.includes(t) ? p * .5 : dedo && t.length > 3 && p > 1 && Math.min(...[-1, 0, 1].map(d => lejos(t, w.slice(0, t.length + d)))) <= (t.length > 6 ? 2 : 1) ? p * .3 : 0;
  const busca = q => { const n = llano(q), c = CATE.find(c => llano(c[1]) === n); if (!n) return []; if (c) return c[2](); const L = n.split(" ").filter(x => !HUECAS.has(x)), Q = L.length ? L : n.split(" "), u = n.replace(/ /g, "");
    for (const dedo of [0, 1]) { const r = fichero().map(({ j, f, w }) => { let s = 0; for (const t of Q) { const m = Math.max(...w.map(x => vale(t, x, dedo))); if (!m) { s = 0; break; } s += m; } const e = Math.max(...f.map(([t, p]) => { const z = t.replace(/ /g, ""); return t.startsWith(n) ? p * 2 : u.length > 2 && z.startsWith(u) ? p : u.length > 3 && z.includes(u) ? p * .5 : dedo && u.length > 4 && p > 1 && lejos(u, z) <= (u.length > 6 ? 2 : 1) ? p * .4 : 0; })); return [j, s + e]; }).filter(x => x[1] > 0); if (r.length) return r.sort((a, b) => b[1] - a[1]).map(x => x[0]); } return []; };
  // ---------- Qué se ve ----------
  let Q = ""; const LISTA = "tetoca.ver"; let ver = "cat"; try { if (localStorage.getItem(LISTA) === "todos") ver = "todos"; } catch {}
  const tarjeta = j => CARD[j] ? CARD[j](here().length) : TJ.tarjeta(j), rejilla = L => `<div class="games">${L.map(tarjeta).join("")}</div>`;
  const plur = (n, a, b) => `${n} ${n === 1 ? a : b}`, nota = k => { const L = cat(k)[2](), r = k === "ingenio" ? TJ.reto.pend() : 0; return r ? `${r === 1 ? "Falta" : "Faltan"} ${plur(r, "reto", "retos")}` : k !== "solo" && L.includes("poker") && S.pk && S.pk.g ? "Poker en curso" : ""; };
  const ficha = ([k, n, L, [b, s, c]]) => { const x = nota(k); return `<button class="ctj" style="--gb:${b};--gs:${s};--gc:${c}" data-a="gcat" data-v="${k}"><div><h3>${n}</h3>${x ? `<em>${x}</em>` : `<p>${plur(L().length, "juego", "juegos")}</p>`}</div>${CARA[k]()}</button>`; };
  const COLOR = { charadas: [SUN, "#CC9410", INK], impostor: ["#763ACF", "#4F2396", "#fff"], poker: ["#0F6B4B", "#094430", "#fff"], bomba: [RED, "#A32720", "#fff"], tabu: [BLUE, "#1E3EA6", "#fff"], probable: [NAR, "#C96F1B", INK], trivia: [ROSA, "#C9708F", INK], lobo: ["#0C1236", "#05081F", "#fff"], bingo: ["#0B7F92", "#07525F", "#fff"], burra: ["#E9D3BF", "#B99A7F", INK] };
  // Los tres últimos. Siempre son tres: mientras no haya tantos, se completa con unos para empezar, y así nada se mueve de lugar
  const ultimos = () => { const u = (S.ult || []).filter(j => todos().includes(j)); return [u.length > 2, [...u, ...["charadas", "impostor", "escalera", "locos", "trivia"].filter(j => !u.includes(j))].slice(0, 3)]; };
  const chica = j => { const t = TJ.reto.traje(j), [b, s, c] = COLOR[j] || TJ.J[j].card; return `<button class="ulj ${t ? "rn" : ""}" style="${t ? t.e : `--gb:${b};--gs:${s};--gc:${c}`}" data-a="${j}">${t ? t.m : ""}<b>${NOM(j)}</b>${t ? t.c : CONVITE.cara(j)}</button>`; };
  const LUPA = "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500L20.500 20.500";
  const nada = () => `<div class="bun">${T(BLUE, "meh", { arms: "wave" })}<h3>Ese no lo tenemos</h3><p>Prueba con otra palabra, como “cartas”, “dibujar” o “detective”.</p><button class="btn sm" data-a="bustodo">Ver todos los juegos</button></div>`;
  const halla = () => { const L = busca(Q); return `<p class="buq" role="status">${L.length ? plur(L.length, "juego", "juegos") : `Sin resultados para “${esc(Q.trim())}”`}</p>${L.length ? rejilla(L) : nada()}`; };
  const lista = () => ver === "todos" ? TJ.GRU.map(([k, t, L]) => `<h2 id="gru-${k}">${t}</h2>${rejilla(L)}`).join("") : `<div class="ctjs">${CATE.map(ficha).join("")}</div>`;
  const casa = () => { const [ya, U] = ultimos(), q = llano(Q); return `<h2 id="buh">Elige un juego</h2>
        <div class="bus"><input id="busj" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Buscar un juego" aria-label="Buscar un juego" value="${esc(Q)}"><button data-a="busx" aria-label="${q ? "Borrar" : "Buscar"}">${I(q ? IC.x : LUPA, 26)}</button></div>
        <div id="bures" ${q ? "" : "hidden"}>${q ? halla() : ""}</div>
        <div id="bucas" ${q ? "hidden" : ""}><h2>${ya ? "Los últimos" : "Para empezar"}</h2><div class="uljs">${U.map(chica).join("")}</div><div class="seg gr busv">${[["cat", "Categorías"], ["todos", "Todos"]].map(([v, t]) => `<button data-a="busver" data-v="${v}" aria-pressed="${ver === v}">${t}</button>`).join("")}</div><div id="bulis">${lista()}</div></div>`; };
  const llegan = (raiz, n = 8) => AN.si() && [...document.querySelectorAll(raiz)].slice(0, n).forEach((e, i) => { e.animate([{ opacity: 0, translate: "0 22px" }, { opacity: 1, translate: "0 0" }], { duration: 260, delay: i * 32, fill: "backwards", easing: "cubic-bezier(.2,.8,.3,1)" }); const f = e.querySelector(":scope>svg:last-of-type"); if (f) f.animate([{ translate: "0 55%" }, { translate: "0 0" }], { duration: 360, delay: 90 + i * 32, fill: "backwards", easing: "cubic-bezier(.3,1.5,.5,1)" }); });
  // Al escribir cambia solo la lista: el teclado no se cierra y nada salta. Con la caja arriba, los resultados se ven encima del teclado
  let ant = ""; const pinta2 = () => { const q = llano(Q), R = $("#bures"), C = $("#bucas"), B = document.querySelector("[data-a=busx]"); if (!R) return; const h = q ? halla() : ""; if (h !== ant || R.hidden === !!q) { const era = !R.hidden && !!q; R.innerHTML = ant = h; if (q && !era) llegan("#bures .gamecard", 4); } if (R.hidden && q || !R.hidden && !q) { B.innerHTML = I(q ? IC.x : LUPA, 26); B.setAttribute("aria-label", q ? "Borrar" : "Buscar"); } R.hidden = !q; C.hidden = !!q; };
  const sube = () => { const e = $("#buh"); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 12, behavior: AN.si() ? "smooth" : "auto" }); };
  document.addEventListener("input", e => { if (e.target.id === "busj") { Q = e.target.value; pinta2(); } });
  document.addEventListener("focusin", e => { if (e.target.id === "busj") { sube(); setTimeout(() => document.activeElement === e.target && sube(), 350); } });
  document.addEventListener("keydown", e => { if (e.target.id === "busj" && e.key === "Enter") e.target.blur(); });
  const limpia = () => { Q = ant = ""; };
  Object.assign(A, {
    busx: () => { const e = $("#busj"); if (llano(Q)) { limpia(); e.value = ""; pinta2(); SND.n(); } e.focus(); },
    busver: v => { if (v === ver) return; ver = v; try { localStorage.setItem(LISTA, v); } catch {} SND.n(); const y = scrollY; draw(); scrollTo(0, y); llegan("#bulis .ctj,#bulis .gamecard"); },
    bustodo: () => { limpia(); ver = "todos"; try { localStorage.setItem(LISTA, ver); } catch {} SND.n(); draw(); sube(); llegan("#bulis .gamecard"); },
    gcat: k => { if (!cat(k)) return; SND.n(); LUG.gcat = 0; limpia(); S.cat = k; go("gcat"); }
  });
  SCR.gcat = () => { const c = cat(S.cat); if (!c) { S.scr = "home"; return SCR.home(); } const [k, n, L, [b, s, t], q] = c; app.innerHTML = `<div class="scr gcs"><div class="top"><button class="ico" data-a="home" aria-label="Volver">${I(IC.back)}</button><h1>${n}</h1></div><div class="ctb" style="--gb:${b};--gs:${s};--gc:${t}"><p>${q}</p>${CARA[k]()}</div>${rejilla(L())}</div>`; };
  // ---------- Dónde estaba cada quien: al volver, la lista sigue en el mismo sitio ----------
  const LUG = {}, sale = de => { if (de === "home" || de === "gcat") LUG[de] = scrollY; if (de === "home") limpia(); }, vuelve = s => s === "home" || s === "gcat" ? LUG[s] || 0 : 0;
  // Desde "Para jugar solo", el juego se abre listo para una persona
  const listo = s => { if (S.cat !== "solo") return; const j = Object.keys(K.PANT).find(x => K.PANT[x] === s); if (!j) return; S.set.modos[j] = "uno"; if (j === "poker") S.set.kmodo = "app"; else if (j === "burra") S.set.umodo = "app"; else if (j === "trivia") S.set.vmode = "solo"; else if (TJ.J[j]) TJ.solo(j); };
  // ---------- Los últimos jugados: cuenta cuando la partida empieza, no al mirar los ajustes ----------
  const EMP = { turn: "charadas", ipass: "impostor", kpass: "poker", ktable: "poker", bready: "bomba", xready: "tabu", qask: "probable", vready: "trivia", vask: "trivia", lpass: "lobo", ncall: "bingo", ncard: "bingo", nchk: "", upasa: "burra", umesa: "burra" };
  const jugo = j => { if (j === "pks") j = "poker"; if (!j || !todos().includes(j) || (S.ult || [])[0] === j) return; S.ult = [j, ...(S.ult || []).filter(x => x !== j)].slice(0, 3); };
  const empieza = s => jugo(s === "gmesa" || s === "gpasa" ? S.gm && S.gm.j : EMP[s]);
  return { casa, sale, vuelve, listo, empieza, jugo, busca, CATE, CARA, llegan };
};

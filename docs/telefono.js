"use strict";
// Teléfono malogrado: las frases y lo que se ve. Las reglas están en motores.js y el lápiz es el mismo de Dibuja y adivina (juegos.js)
// TELF: frases escritas a mano. TELA: piezas que se combinan (quién, qué hace, dónde o cómo). Una acción que termina en punto no lleva lugar. Todas caben en 60 letras y se pueden dibujar
const TELF = `
Un gato manejando una combi
La abuela ganando una carrera de motos
Un pollo a la brasa escapando del horno
Un perro que se comió la tarea
El cobrador de la combi cantando ópera
Una tía sacándole fotos a la comida
Un cuy con capa de superhéroe
Un fantasma que le tiene miedo a la gente
Una llama en la fila del banco
El abuelo bailando arriba de la mesa
Un pulpo tocando batería
Una vaca saltando con paracaídas
Un ladrón que se robó una sandía gigante
Un extraterrestre probando ceviche
Un dinosaurio cepillándose los dientes
Una piñata que se venga de los niños
Un robot llorando frente a una cebolla
Una jirafa atorada en un ascensor
Un pingüino vendiendo helados en el desierto
El mago que se desapareció a sí mismo
Un bebé manejando un camión
Una sirena en una tina muy chiquita
Un ratón asustando a un elefante
Un vampiro en el dentista
Un caracol ganando una carrera
Una momia sin papel higiénico
Un tiburón con flotador
La novia que llegó en burro a su boda
Un perro paseando a su dueño
Un astronauta que olvidó las llaves
Una gallina que puso un huevo cuadrado
El doctor desmayado y el paciente ayudándolo
Un árbol de Navidad que camina
Un señor peleando con su paraguas
Una paloma robándose un sándwich
Un pez que no sabe nadar
Una hormiga cargando un refrigerador
El luchador que le teme a una mariposa
Un cocinero persiguiendo a una langosta
Dos osos jugando ajedrez en la nieve
Una señora con un nido en la cabeza
El arquero atajando un pastel
Un payaso triste comiendo sopa
Un zombi haciendo yoga
Una novia en patineta
Un camello con sed
Un mono dando clases de matemáticas
El sol usando lentes de sol
La luna durmiendo en una hamaca
Una nube lloviendo solo sobre una persona
Un pirata mareado en un columpio
Un pirata con dos parches
Una tortuga con cohetes
El rey sentado en un inodoro de oro
Un caballero peleando con un mosquito
Una bruja que choca contra un poste
Un unicornio en el taller mecánico
Un burro leyendo el periódico
Una serpiente que no encuentra su cola
Un tenedor enamorado de un enchufe
Un perro caliente persiguiendo a un perro
Una papa sentada en un sofá viendo tele
Un huevo frito tomando sol en la playa
Una palta haciendo ejercicio
Un ají picándose los ojos
Una causa con forma de castillo
Un anticucho usado como espada
El panetón que nadie quiso
Una torta que se cae en plena fiesta
El tío dormido en la fiesta con sombrero
La mamá buscando algo que tienes en la mano
El papá armando un mueble al revés
Un niño escondiendo verduras en la maceta
Una familia entera en una sola moto
Un taxista perdido en la selva
La vecina espiando con binoculares
Un señor que se quedó dormido en el bus
Una chancla volando por la cocina
Un pasajero abrazado a un televisor
Una combi con cincuenta personas adentro
Un ekeko cargado de celulares
Una cometa enredada en una antena
Un surfista sobre un caballito de totora
Una alpaca en la peluquería
Un cóndor llevando una maleta
Una foca pidiendo pescado en el mercado
Un lobo marino durmiendo en una banca
Un gallinazo con corbata
La marinera bailada por dos gatos
Un sapo esperando un beso
El dragón que solo escupe burbujas
Una princesa cargando al dragón
Un gigante con zapatos apretados
Un duende en la lavadora
El lobo disfrazado de abuelita en el gimnasio
Tres cerditos construyendo un edificio
El conejo que perdió la carrera por dormir
Un genio atrapado en una botella de gaseosa
Papá Noel atorado en la chimenea
Papá Noel en la playa con sandalias
Un reno con la nariz tapada
Un muñeco de nieve en una sauna
El conejo de Pascua huyendo de una gallina
Un esqueleto haciendo dieta
Una calabaza asustada por un niño
Un murciélago que le teme a la oscuridad
Un detective buscando su propia lupa
Un policía persiguiendo a un pato
Un bombero apagando una vela
Un fotógrafo que corta las cabezas
Un cartero perseguido por un perro chiquito
Un peluquero calvo
El plomero dentro del tubo
Un barbero cortándole el pelo a un león
Una bailarina con botas de lluvia
Un equilibrista sobre un tallarín
El hombre bala que se quedó en el cañón
Un domador escondido del gatito
Una orquesta de ranas
Un cantante al que nadie escucha
Un karaoke de elefantes
La guitarra que muerde
Un piano cayendo sobre una mesa
Un futbolista pateando una sandía
El árbitro escondido detrás del arco
Un partido de fútbol entre abuelas
Un perro metiendo un gol
Un boxeador con guantes de cocina
Un sumo en bicicleta
Un corredor con aletas de buzo
Un nadador en una piscina de fideos
Un ciclista bajando las escaleras
Un esquiador en una duna
Una carrera de camas
Un salto en paracaídas con sombrilla
Un tren hecho de zapatos
Un barco en medio del desierto
Un avión que mueve las alas como pájaro
Un submarino lleno de gatos
Un helicóptero recogiendo una vaca
Un carro con patas de gallina
Una bicicleta para diez personas
Un cohete con forma de zanahoria
Una casa volando con globos
Una casa que camina con piernas largas
Una puerta en medio de la playa
Un castillo de arena con gente adentro
Una isla con forma de zapato
Un volcán que lanza palomitas
Una montaña con cosquillas
Un río de chocolate con cocodrilos
Una lluvia de tornillos
Un arcoíris que termina en un basurero
Un rayo cayéndole a un pavo
Un huracán de calcetines
Un iceberg con una puerta
Una planta que se come el control remoto
Un cactus que quiere un abrazo
Una flor que huele a pies
Un árbol que da zapatos
Un espantapájaros lleno de pájaros
Una zanahoria persiguiendo a un conejo
Un tomate sonrojado
Una cebolla que hace llorar al cocinero
Un plátano resbalándose con una cáscara
Una sandía con sombrero de playa
Un pan que se quemó tomando sol
Una sopa con un pez vivo
Un tallarín infinito
Una pizza del tamaño de una cancha
Un helado derritiéndose en una cabeza
Una hamburguesa que se come a una persona
Un chupetín pegado en el pelo
Un huevo con miedo a la sartén
Una tetera que da consejos
Un inodoro que habla
Una ducha que lanza café
Un espejo que muestra a otra persona
Un reloj que corre
Una silla que se escapa
Una lámpara que ronca
Una escoba bailando con un trapeador
Un calcetín buscando a su pareja
Un pantalón que camina solo
Un zapato lleno de hormigas
Un sombrero con un conejo bravo
Unos lentes que ven fantasmas
Una mochila con brazos
Un celular que pide comida
Un teléfono malogrado que explota
Un televisor lleno de peces
Una computadora comiéndose un sándwich
Un robot planchando a un gato
Un robot enamorado de una licuadora
Una aspiradora que se tragó al perro
Un videojuego que atrapa a un niño
Un control remoto que controla al papá
Una cámara que saca la lengua
Un extraterrestre bailando huayno
Un extraterrestre raptando una vaca
Un platillo volador estacionado en doble fila
Un marciano haciendo cola en el mercado
Un astronauta regando plantas en la luna
Un planeta con bufanda
Una estrella que se cayó en una piscina
Un perro en la luna aullándole a la Tierra
Un científico con el pelo en llamas
Una bañera llena de sapos
Un bebé con bigote
Un bebé levantando pesas
Un abuelo en patines con un perro
Una abuela tejiendo una bufanda infinita
Una abuela dando un golpe de karate
Un profesor dormido en la clase
Un niño entrando por la ventana del colegio
Un alumno escondido en el casillero
Una niña paseando un cocodrilo
Unos gemelos que no se parecen
Una señora hablándole a un maniquí
Un señor besando un cactus
Una pareja compartiendo un chicle
Un novio atrapado en el pastel de bodas
El invitado que se come toda la torta
Un cumpleaños sin invitados
Un regalo que hace tictac
Una fiesta dentro de un ascensor
Un sonámbulo en el supermercado
Un señor roncando y volando las sábanas
Alguien que se pegó la mano a la cara
Alguien que lleva un piano en la espalda
Alguien estornudando sobre la torta
Alguien con la cabeza en una pecera
Alguien peinando a una ballena
Una ballena en una piscina de plástico
Un cangrejo cortándole el pelo a una medusa
Una estrella de mar firmando autógrafos
Un delfín jugando básquet
Un pulpo abrazando a ocho personas
Una almeja con dientes postizos
Un hipopótamo bailando ballet
Un rinoceronte en una cristalería
Un canguro con un bebé humano en la bolsa
Un koala en un poste de luz
Un oso panda comiendo tallarines
Un perezoso tratando de atrapar el bus
Un cocodrilo con frenillos
Un león con ruleros
Un tigre vegetariano
Un mapache lavando platos
Un búho con lentes que no ve
Un loro que cuenta secretos
Un flamenco con una pata enyesada
Un avestruz con la cabeza en el inodoro
Un pavo real calvo
Un pollito perdido en una fábrica de huevos
Una mosca en la nariz del rey
Una abeja alérgica a las flores
Una araña tejiendo una chompa
Una cucaracha con tacones
Un gusano saliendo de una manzana con maleta
Una pulga en un circo
Un erizo inflando globos
Un puercoespín que quiere un abrazo
Una cabra comiéndose un billete
Una oveja que cuenta personas para dormir
Un caballo montado sobre un jinete
Un toro con pañuelo rojo
Un gato pescando en una pecera
Un gato ladrándole a un perro
Un perro manejando a su familia
Un perro mirando pollos girar
Un hámster moviendo un carro
`.trim().split("\n");
const TELA = {
  s: "Un gato|Un perro salchicha|Una vaca|Un toro|Un burro|Un cuy|Una llama|Una alpaca|Un pulpo|Un tiburón|Una ballena|Un pingüino|Un elefante|Una jirafa|Un mono|Un gorila|Un oso|Un león con ruleros|Un cocodrilo|Una tortuga|Un caracol|Una rana|Un pato|Una gallina|Un gallo|Una paloma|Un loro|Un búho|Una hormiga|Una abeja|Una araña|Un mosquito|Un cangrejo|Un conejo|Un ratón|Un chancho|Una oveja|Un camello|Un dinosaurio|Un dragón|Un unicornio|Una sirena|Un vampiro|Una momia|Un zombi|Un fantasma|Una bruja|Un duende|Un pirata|Un robot|Un extraterrestre|Un astronauta|Un superhéroe|Un ninja|Un payaso|Un mago|Un rey|Una reina|Una princesa|Un caballero con armadura|Un vaquero|Un futbolista|Un boxeador|Un luchador enmascarado|Un buzo|Un bombero|Un policía|Un ladrón|Un doctor|Una enfermera|Un profesor|Un cocinero|Un heladero|Un taxista|Un cartero|Un pintor|Un abuelo|Una abuela|Una tía|Una suegra|Dos gemelos|Tres amigas|Una novia|Una familia|Un muñeco de nieve|Papá Noel|Un esqueleto|Una papa|Una palta|Un huevo frito|Un plátano|Una zanahoria|Una sandía|Un helado|Un cactus|Una nube".split("|"),
  a: "bailando|bailando huayno|bailando salsa|cantando|cantando en la ducha.|llorando|durmiendo|roncando|estornudando|haciendo yoga|haciendo ejercicio|levantando pesas|corriendo|gateando|patinando|montando bicicleta|manejando un tractor|manejando una combi|remando|pescando|pescando un zapato|nadando en gelatina.|buceando en una sopa.|tomando sol|tomando café|comiendo tallarines|comiendo ceviche|comiendo pizza|comiéndose un zapato|cocinando un pastel|cocinando una sopa de letras|vendiendo helados|vendiendo globos|comprando papel higiénico|lavando platos|lavando ropa|planchando una camisa|barriendo|regando un cactus|pintando un cuadro|pintando una pared|tocando guitarra|tocando batería|tocando el piano|tocando flauta|jugando fútbol|jugando ajedrez|jugando tenis|jugando a las escondidas|saltando la cuerda|saltando con paracaídas.|volando una cometa|volando con globos.|cayendo de un árbol.|trepando un poste.|leyendo el periódico|leyendo un libro al revés|escribiendo una carta de amor|tomándose una foto|hablando por teléfono|viendo televisión|viendo una película de terror|contando chistes|dando un discurso|pidiendo la mano|casándose|celebrando su cumpleaños|soplando velas|abriendo un regalo|rompiendo una piñata|buscando un tesoro|cargando un refrigerador|cargando un piano|empujando un carro|cavando un hueco|construyendo un castillo|armando un rompecabezas|cepillándose los dientes|cortándose el pelo|maquillándose|probándose zapatos|persiguiendo a un pollo|persiguiendo una mariposa|escapando de un mosquito.|escapando de una chancla.|peleando con un paraguas|peleando con una almohada|abrazando un árbol.|besando a un sapo|paseando un pez|domando un gusano|montando un avestruz|haciendo malabares|haciendo cola|haciendo burbujas|esperando el bus|manejando un submarino.|disparando ketchup|resbalándose con un jabón|lanzando pasteles|soñando con pollo a la brasa.".split("|"),
  l: "en la luna|en la playa|en el desierto|en la selva|en la nieve|en el mercado|en el banco|en el dentista|en el circo|en un ascensor|en un avión|en una combi|en un barco|en un submarino|en una isla desierta|en una boda|en un castillo|en la cocina|en el baño|en una bañera|en el techo|en un columpio|en una hamaca|en una montaña rusa|en un volcán|en una cueva|en un árbol|en un estadio|en una piscina|en una pecera|en un inodoro gigante|en el espacio|en el gimnasio|en la peluquería|en el supermercado|en un semáforo|en plena clase|en una nube|bajo la lluvia|bajo el agua|bajo la cama|dentro de una lavadora|dentro de una caja|dentro de un zapato|encima de un caballo|encima de un elefante|encima de un camión|con sombrero de charro|con zapatos de tacón|con traje de baño|con una olla en la cabeza|con los ojos vendados|en pijama|en patines|en zancos|de cabeza".split("|")
};
window.TTTEL = K => {
  const { AN, $, app, S, A, RS, RE, T, I, IC, HAT, AV, INK, RED, SUN, MINT, BLUE, GREEN, P, esc, rcget, rcara, save, keep, open, shutSheet, ropt, rbarra, toast, SND, buzz, ly, lightBg, sheet, alta, J, D, gm, vista, mover, tit, panel, V, Q, E, todas, NOM, pl, cap, ORO, bt, miro, az, formas, reloj, barraU, TIN, raya, lapiz, herr, L0, hoja, repinta, renv, compartir } = K;
  const { HOJA, dicho, llana, iguales } = MO.U, MAR = "#35CBD0", MOR = "#7A4BD8", aqui = () => S.scr === "rroom" ? [RS.d.b, { yo: RS.d.yo, d: RS.d }] : vista(), quieto = () => !AN.si(), una = a => a[az(a.length)];
  Object.assign(RE, { sinfrase: "Escribe algo primero", hojavacia: "Dibuja algo primero", juzga: "Primero digan cómo llegó la frase" });
  HAT.tele = `<path d="M20 25q-13 3-7 11t-3 11 1 9" fill="none" stroke="#1F2A6B" stroke-width="4" stroke-linecap="round"/><path d="M15 24V8Q15-20 60-20T105 8V24Q105 32 97 32H82Q74 32 74 24V15Q74 11 60 11T46 15V24Q46 32 38 32H23Q15 32 15 24z" fill="#D93A30" stroke="#1F2A6B" stroke-width="3" stroke-linejoin="round"/><path d="M57-20l7 10-10 6 8 15" fill="none" stroke="#1F2A6B" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M107-34L95-18h9l-4 13 16-19h-10l5-10z" fill="#FFC531" stroke="#1F2A6B" stroke-width="2.500" stroke-linejoin="round"/>`;
  const LAPIZ = "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3", COMP = "M12 15V4M8 8l4-4 4 4M5 13v6h14v-6";

  /* ---------- las frases ---------- */
  const arma = largo => { for (;;) { const s = una(TELA.s), a = una(TELA.a), p = a.endsWith("."), t = `${s} ${p ? a.slice(0, -1) : a}${largo && !p ? " " + una(TELA.l) : ""}`, w = llana(t).match(/[a-zñ]{5,}/g); if (t.length <= 60 && new Set(w.map(q => q.slice(0, 5))).size === w.length) return t; } };
  // Una escrita a mano que no salga hace poco, y dos armadas
  const amano = () => { const u = S.tus = S.tus || [], L = TELF.map((_, i) => i).filter(i => !u.includes(i)), i = una(L); u.push(i); while (u.length > TELF.length - 60) u.shift(); return TELF[i]; };
  const tres = () => { const L = [amano(), arma(0), arma(1)]; for (let i = 2; i > 0; i--) { const j = az(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };

  /* ---------- una hoja en pocas letras: se simplifica el trazo y se guarda cada punto como distancia al anterior ---------- */
  const CH = n => String.fromCharCode(n < 57 ? 35 + n : 36 + n), NU = c => { const n = c.charCodeAt(0); return n < 92 ? n - 35 : n - 36; }; // 91 letras seguras: 89 para números, } salta lejos, ~ empieza un trazo
  const flaco = (P, e) => { // quita los puntos que no cambian la forma
    const n = P.length / 2; if (n < 3) return P; const si = new Uint8Array(n), Z = [[0, n - 1]]; si[0] = si[n - 1] = 1;
    while (Z.length) { const [a, b] = Z.pop(), x = P[2 * a], y = P[2 * a + 1], u = P[2 * b] - x, v = P[2 * b + 1] - y, l = u * u + v * v; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const p = P[2 * i] - x, q = P[2 * i + 1] - y, t = l ? Math.max(0, Math.min(1, (p * u + q * v) / l)) : 0, d = Math.hypot(p - t * u, q - t * v); if (d > m) { m = d; k = i; } } if (m > e) { si[k] = 1; Z.push([a, k], [k, b]); } }
    return P.filter((_, i) => si[i >> 1]);
  };
  const trazos = l => { const R = []; for (const s of l) { if (s[0] === 1 || !R.length) R.push([s[1], s[2], s.slice(3)]); else R.at(-1)[2].push(...s.slice(s[3] === R.at(-1)[2].at(-2) && s[4] === R.at(-1)[2].at(-1) ? 5 : 3)); } return R; };
  const guarda = l => { const R = trazos(l); for (let e = 2; e < 40; e *= 1.6) { let o = ""; for (const [c, g, P] of R) { const F = flaco(P, e).map(n => Math.round((n + 50) / 2)); o += "~" + CH(c) + CH(g > 20 ? 1 : 0); let x = 0, y = 0; for (let i = 0; i < F.length; i += 2) { const u = F[i] - x, v = F[i + 1] - y; if (i && !u && !v) continue; o += i && Math.abs(u) < 45 && Math.abs(v) < 45 ? CH(u + 44) + CH(v + 44) : (i ? "}" : "") + CH(F[i] / 89 | 0) + CH(F[i] % 89) + CH(F[i + 1] / 89 | 0) + CH(F[i + 1] % 89); x = F[i]; y = F[i + 1]; } } if (o.length <= 9000) return o; } return ""; };
  const lee = t => { const R = []; if (!HOJA.test(t || "")) return R; for (const q of t.split("~").slice(1)) { const n = [...q].map(NU), P = []; let i = 2, x = 0, y = 0, lejos = 1; while (i < n.length) { if (n[i] === 89) { lejos = 1; i++; continue; } if (lejos) { x = n[i] * 89 + n[i + 1]; y = n[i + 2] * 89 + n[i + 3]; i += 4; lejos = 0; } else { x += n[i] - 44; y += n[i + 1] - 44; i += 2; } if (!Number.isFinite(x + y)) break; P.push(x * 2 - 50, y * 2 - 50); } if (P.length) R.push([Math.min(9, n[0]), n[1] ? 34 : 12, P]); } return R; };
  const enRaya = R => R.map(([c, g, P]) => [1, c, g, ...P]); // para seguir dibujando sobre una hoja guardada
  const papel = (e, R, n = 1e9) => { const c = e.getContext("2d"), k = e.width / 1000; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#fff"; c.fillRect(0, 0, 1000, 1000); for (const [co, g, P] of R) { if (n <= 0) break; raya(c, [1, co, g, ...P.slice(0, Math.max(2, 2 * Math.ceil(n)))]); n -= P.length / 2; } return n < 0; };

  /* ---------- hojas que ya puede ver este celular, y copias cifradas de todas por si el servidor se reinicia ---------- */
  const HO = { id: null, v: {} }, CO = { id: null, k: {} }, LL0 = "tetoca.hojas"; try { Object.assign(CO, JSON.parse(localStorage[LL0] || "{}")); } catch {}
  const pone = (o, id, c) => { if (o.id !== id) { o.id = id; o[c] = {}; } return o[c]; }, dame = h => S.scr === "rroom" ? HO.id === `${RS.d.sala}/${RS.d.ronda}` ? HO.v[h] : null : gm() && gm().g.hj ? gm().g.hj[h] : null;
  const llega = m => {
    if (m.t === "hj") { Object.assign(pone(HO, m.r, "v"), m.l); return pintaH(); }
    if (m.t === "hc") { pone(CO, m.r, "k")[m.h] = m.k; try { localStorage[LL0] = JSON.stringify(CO); } catch {} return; }
    if (m.t === "hp" && CO.id === m.r) { let L = [], n = 0; const va = () => { if (L.length) renv({ t: "hc", r: m.r, l: L }); L = []; n = 0; }; for (const h of m.l) { const k = CO.k[h]; if (!k) continue; if (n + k.length > 6e4) va(); L.push([h, k]); n += k.length; } va(); }
  };
  const saluda = sala => ({ hr: CO.id && CO.id.startsWith(sala + "/") ? CO.id : HO.id && HO.id.startsWith(sala + "/") ? HO.id : null, hc: CO.id && CO.id.startsWith(sala + "/") ? Object.keys(CO.k) : [], hv: HO.id && HO.id === CO.id ? Object.keys(HO.v) : [] }); // lo que ya tengo, para que el servidor no lo mande otra vez

  // Un dibujo se traza solo la primera vez que aparece. ca: el que se está trazando ahora
  let ca = null; const pintaH = () => { document.querySelectorAll("canvas[data-h]").forEach(e => { if (ca && ca.h === e.dataset.h && e.dataset.t) return; const t = dame(e.dataset.h); e.classList.toggle("falta", !t); papel(e, lee(t)); }); };
  const traza = (h, ms) => {
    const id = ca = { h, t: performance.now(), s: 0 }; const paso = () => {
      if (ca !== id) return; const e = app.querySelector(`canvas[data-h="${h}"][data-t]`); if (!e) { ca = null; return; } const R = lee(dame(h)); if (!R.length) { if (performance.now() - id.t > 4000) ca = null; else requestAnimationFrame(paso); id.t = Math.max(id.t, performance.now() - 100); return; }
      const n = R.reduce((a, r) => a + r[2].length / 2, 0), p = Math.min(1, (performance.now() - id.t) / ms), q = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; e.classList.remove("falta"); papel(e, R, p < 1 ? n * q : 1e9); if (p < 1) { if (performance.now() - id.s > 210) { id.s = performance.now(); SND.lapiz(); } requestAnimationFrame(paso); } else ca = null;
    }; paso();
  };

  /* ---------- lo que llevo a medias: viaja cada tanto, por si se acaba el tiempo o se corta la conexión ---------- */
  const MED = "tetoca.media", med = { p: null, ult: 0, tm: 0, sucio: 0 }, clavem = (v, x) => (x.uno ? "u" + S.grev : `${x.d.sala}/${x.d.ronda}`) + "." + v.paso;
  const lleva = v => v.paso % 2 ? guarda(L0.l) : D.tt || "";
  const envia = () => { clearTimeout(med.tm); med.tm = 0; const [v, x] = aqui(); if (!med.sucio || !v || v.fin || v.fase === "revela" || v.paso !== med.p) return; med.sucio = 0; med.ult = Date.now(); const t = lleva(v); try { localStorage[MED] = JSON.stringify({ k: clavem(v, x), t }); } catch {} if (x.uno) { const m = gm(); if (m && m.g.turno === m.ve) MO.tele.borra(m.g, m.ve, t); } else if (v.orden.includes(x.yo) && !v.ya.includes(x.yo)) renv({ t: "tr", s: [v.paso, t] }); };
  const tocado = v => { med.p = v.paso; med.sucio = 1; const c = $("#rclk"), fin = c && /^0:0[0-3]$/.test(c.textContent), w = (fin ? 250 : 2500) - (Date.now() - med.ult); if (w <= 0) envia(); else if (!med.tm) med.tm = setTimeout(envia, w); else if (fin) { clearTimeout(med.tm); med.tm = setTimeout(envia, w); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden && med.sucio && (gm() && gm().j === "tele" && S.scr === "gmesa" || S.scr === "rroom" && RS.d && RS.d.juego === "tele")) envia(); });
  const media = k => { try { const o = JSON.parse(localStorage[MED] || "{}"); return o.k === k ? o.t : ""; } catch { return ""; } };

  /* ---------- piezas ---------- */
  const fila = (v, x) => `<div class="ppx ${v.orden.length > 6 ? "mu" : ""}">${v.orden.map(i => { const ya = v.ya.includes(i); return `<div data-q="${i}" class="${ya ? "ya" : ""} ${x.yo === i ? "yo" : ""}"><i>${rcara(i, ya ? "yay" : "side", { cls: "av" })}<u class="${ya ? "" : "es"}">${I(ya ? IC.ok : LAPIZ, 13, ya ? "#fff" : INK)}</u></i><b>${Q(i, x)}</b></div>`; }).join("")}</div>`;
  const relo = (v, x) => `<div class="jpt">${barraU(x)}<b id="${x.uno ? "gclk" : "rclk"}"></b></div>`, faltan = (v, x) => { const L = v.orden.filter(i => !v.ya.includes(i)); return L.length > 3 ? `Faltan ${L.length} personas` : L.length ? `${L.length > 1 ? "Faltan" : "Falta"} ${ly(L.map(NOM))}` : "¡Ya están todos!"; };
  const lamina = (h, o = {}) => h ? `<canvas data-h="${h}" ${o.t ? 'data-t="1"' : ""} width="${o.w || 800}" height="${o.w || 800}" role="img" aria-label="Dibujo"></canvas>` : `<div class="tlb">${T(MOR, "meh")}<b>${o.b || "Hoja en blanco"}</b></div>`;
  const cita = t => `“${esc(t)}”`, zt = t => t && t.length > 34 ? "lar" : "";
  const quien = (i, x, t) => `<small>${rcara(i, "side", { cls: "av" })}${t}</small>`, hizo = (q, x) => q.k === "d" ? q.h ? `${Q(q.id, x)} ${V(q.id, x, "dibujaste", "dibujó")}` : `${Q(q.id, x)} no ${V(q.id, x, "dibujaste", "dibujó")} nada` : q.k === "f" ? `${Q(q.id, x)} ${V(q.id, x, "empezaste", "empezó")} con` : q.t ? `${Q(q.id, x)} ${V(q.id, x, "viste", "vio")}` : `${Q(q.id, x)} no ${V(q.id, x, "supiste", "supo")} qué decir`;
  const globo = (q, x, cls = "", fl) => `<div ${fl ? `data-fl="${fl}"` : ""} class="tlg ${cls} ${q.k === "f" ? "ini" : ""} ${zt(q.t)}">${quien(q.id, x, hizo(q, x))}${q.t ? `<b>${esc(q.t)}</b>` : ""}</div>`;
  const puntas = c => { const a = c.l[0], z = [...c.l].reverse().find(q => q.k !== "d" && q.t); return [a.t, z === a ? null : z.t, c.v == null ? MO.tele.igual(c) : c.v, MO.tele.igual(c) === 2]; }; // cómo empezó, cómo llegó (nada, si nadie supo qué decir), lo que decidió quien la empezó, y si llegó letra por letra
  const VER = [["¡Se malogró!", "", "Se malogró"], ["Más o menos", "mm", "Más o menos"], ["¡Intacta!", "ok", "Intacta"]];
  A.telj = v => mover({ a: "juzga", v: +v });
  const deq = (c, x) => c.d === x.yo && !(x.uno && !x.app) ? "Tu frase" : `La frase de ${NOM(c.d)}`;

  /* ---------- elegir la frase ---------- */
  const caja = (v, ph, bo) => `<form class="field" data-f="tele"><input id="rgu" maxlength="60" value="${esc(D.tt || "")}" placeholder="${ph}" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" aria-label="${ph}"><button class="btn">${bo}</button></form>`;
  const listo = v => { const e = $("#rgu"); if (e) { e.blur(); } med.sucio = 0; clearTimeout(med.tm); med.tm = 0; const w = aqui()[0]; D.mio = w.paso % 2 ? { p: w.paso, v } : null; mover({ a: "listo", p: w.paso, v }); };
  formas.tele = f => { const t = dicho($("#rgu", f).value); if (t.length < 2) { toast("Escribe algo primero", 1); SND.nop(); return AN.tiembla(".tlp .field", 0, 8, 340); } D.tt = t; listo(t); };
  document.addEventListener("input", e => { if (e.target.id === "rgu" && e.target.closest("[data-f=tele]")) { D.tt = e.target.value; tocado(aqui()[0]); } });
  A.teli = (v, b) => { D.tt = D.op[+b.dataset.n]; listo(D.tt); }; A.telo = () => { D.op = tres(); SND.baraja ? SND.desliza() : 0; keep(); if (AN.si()) [0, 1, 2].forEach(i => AN.mueve(`.tlo button:nth-child(${i + 1})`, [{ rotate: "x 90deg", opacity: .4 }, { rotate: "x 0deg", opacity: 1 }], { d: 260, at: i * 60, e: AN.SALE, libre: 1 })); };
  A.tels = () => mover({ a: "sigo" }); A.telf = () => { const v = aqui()[0], t = guarda(L0.l); if (!t) { toast("Dibuja algo primero", 1); SND.nop(); return AN.tiembla(".jcv canvas", 0, 7, 320); } listo(t); };

  /* ---------- la tira completa de una frase, y su imagen para compartir ---------- */
  const album = () => { const [v] = aqui(); return v.album || []; }, tira = (c, x) => `<div class="tla">${c.l.map(q => q.k === "d" ? `<div class="tld">${quien(q.id, x, hizo(q, x))}${q.h ? lamina(q.h, { w: 600 }) : ""}</div>` : globo(q, x)).join("")}</div>`;
  A.telv = k => { const c = album()[+k], [, x] = aqui(); if (x.uno) x.yo = null; D.vk = +k; open("telv", deq(c, x), `${tira(c, x)}<div class="tls"><button class="btn" data-a="telc" data-v="${k}">${I(COMP, 24, "#fff")}Compartir</button></div>`); pintaH(); prep(+k); };
  const W = 1080, FU = '"Baloo TT","Baloo 2",sans-serif'; let img = null;
  const lienzo = async c => {
    try { await Promise.all([800, 600].map(p => document.fonts.load(`${p} 60px "Baloo TT"`))); } catch {}
    const g = c.l.filter((q, i) => q.k !== "d" || q.h), pas = g.slice(1), P2 = []; for (const q of pas) q.k === "d" ? P2.push([q, null]) : P2.length && !P2.at(-1)[1] ? P2.at(-1)[1] = q : P2.push([null, q]); const [, , ve] = puntas(c), uno = P2.length < 2, cw = uno ? 640 : 486, gap = 36, cap2 = 178, ch = cw + cap2, nf = uno ? 1 : Math.ceil(P2.length / 2), top = 486, H = top + nf * (ch + gap) + 118;
    const e = document.createElement("canvas"); e.width = W; e.height = H; const x = e.getContext("2d"), rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); }, caj = (a, b, w, h, r, f, s, l) => { rr(a, b, w, h, r); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = l; x.stroke(); } };
    const letra = (z, p = 800) => x.font = `${p} ${z}px ${FU}`, parte = (t, w) => { const L = [""]; for (const p of t.split(" ")) { const n = L.at(-1) ? L.at(-1) + " " + p : p; if (x.measureText(n).width <= w) L[L.length - 1] = n; else L.push(p); } return L; };
    const texto = (t, cx, cy, w, h, z, col, p) => { let L; for (;;) { letra(z, p); L = parte(t, w); if (L.length * z * 1.08 <= h && L.every(l => x.measureText(l).width <= w) || z < 20) break; z -= 2; } x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "alphabetic"; const m = x.measureText("H").actualBoundingBoxAscent, y0 = cy - (L.length - 1) * z * .54 + m / 2; L.forEach((l, i) => x.fillText(l, cx, y0 + i * z * 1.08)); };
    const cartel = (t, cx, cy, z, gi, f, co, al) => { letra(z); const w = x.measureText(t).width + z * .9; x.save(); x.translate(cx, cy); x.rotate(gi * Math.PI / 180); caj(-w / 2, -al / 2, w, al, al * .27, f, INK, 9); texto(t, 0, 0, w, al, z, co); x.restore(); };
    x.fillStyle = MAR; x.fillRect(0, 0, W, H); x.fillStyle = "#4FD8DB"; for (let i = 0; i < 24; i++) { const a = i * 15 * Math.PI / 180; x.beginPath(); x.moveTo(W / 2, 330); x.lineTo(W / 2 + Math.cos(a) * 3e3, 330 + Math.sin(a) * 3e3); x.lineTo(W / 2 + Math.cos(a + .13) * 3e3, 330 + Math.sin(a + .13) * 3e3); x.fill(); }
    cartel("¡Te Toca!", W / 2, 92, 92, -2.5, RED, "#fff", 132); cartel("Teléfono malogrado", W / 2, 206, 60, 1.5, SUN, INK, 92); caj(54, 286, W - 108, 164, 40, "#fff", INK, 9); letra(34, 600); x.fillStyle = "#59628F"; x.textAlign = "center"; x.fillText(`${P(c.l[0].id).name} empezó con`, W / 2, 338); texto(c.l[0].t, W / 2, 392, W - 180, 88, 52, INK);
    for (let i = 0; i < P2.length; i++) {
      const [d, a] = P2[i], fi = i / 2 | 0, solo = uno || i === P2.length - 1 && P2.length % 2, X = solo ? (W - cw) / 2 : 36 + i % 2 * (cw + gap), Y = top + fi * (ch + gap), gi = [-.7, .8, .6, -.8][i % 4]; x.save(); x.translate(X + cw / 2, Y + ch / 2); x.rotate(gi * Math.PI / 180); x.translate(-cw / 2, -ch / 2); caj(0, 0, cw, ch, 36, "#fff", INK, 9);
      if (d) { const t = document.createElement("canvas"); t.width = t.height = cw - 26; papel(t, lee(dame(d.h))); x.save(); rr(13, 13, cw - 26, cw - 26, 26); x.clip(); x.drawImage(t, 13, 13); x.restore(); const n = P(d.id).name; letra(28, 700); const w = x.measureText(n).width + 34; caj(24, cw - 66, w, 46, 23, INK); x.fillStyle = "#fff"; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillText(n, 41, cw - 33); } else texto("Hoja en blanco", cw / 2, cw / 2, cw - 80, 200, 52, "#9AA3CC");
      x.strokeStyle = "#DCE2F4"; x.lineWidth = 5; x.beginPath(); x.moveTo(26, cw + 2); x.lineTo(cw - 26, cw + 2); x.stroke(); if (a) { letra(29, 600); x.fillStyle = "#59628F"; x.textAlign = "center"; x.fillText(a.t ? `${P(a.id).name} vio` : `${P(a.id).name} no supo qué decir`, cw / 2, cw + (a.t ? 46 : 96)); if (a.t) texto(a.t, cw / 2, cw + 108, cw - 56, 98, 44, INK); } x.restore();
    }
    const yf = H - 74; cartel(["¡Se malogró!", "Llegó más o menos", "¡Llegó intacta!"][ve], W / 2, yf, 60, -1.5, [INK, SUN, GREEN][ve], ve === 1 ? INK : "#fff", 96); return e;
  };
  const foto = async c => { const e = await lienzo(c); return new Promise((si, no) => e.toBlob(b => b ? si(new File([b], "te-toca.png", { type: "image/png" })) : no(new Error("sin imagen")), "image/png")); };
  const prep = k => { const c = album()[k]; img = { k, c, f: foto(c) }; img.f.catch(() => 0); };
  A.telc = async k => { k = +k; const c = album()[k]; if (!img || img.k !== k || JSON.stringify(img.c) !== JSON.stringify(c)) prep(k); const [a, z, ve, id] = puntas(c), t = `*¡Te Toca!*\n${ve === 2 && id ? `El teléfono no se malogró: “${a}” llegó intacta.` : z == null ? `Empezó como “${a}”\nY en el camino se perdió` : `Empezó como “${a}”\nTerminó como “${z}”${["", "\nLlegó más o menos.", "\nEs lo mismo: ¡llegó intacta!"][ve]}`}\n\nJuega Teléfono malogrado y muchos juegos más:`; let q = null; try { q = await img.f; } catch {} if (!q || !await compartir(t, window.TT_PAGINA, q)) await compartir(t, window.TT_PAGINA); };

  const malas = (v, k = 0) => (v.album || []).filter(c => puntas(c)[2] === k).length;
  // El sello con lo que decidió quien empezó la frase
  const sella = (v, at) => { const ve = puntas({ l: v.l, v: v.vd })[2]; E(at, "sello"); E(at + 250, ["risa", "boing", "tachan"][ve]); buzz([0, at, 90]); };
  const estampa = (v, at) => { AN.mueve(".tlz", [{ scale: 3, opacity: 0, rotate: "-26deg" }, { scale: .9, opacity: 1, rotate: "-7deg", offset: .6 }, { scale: 1, rotate: "-9deg" }], { d: 300, at }); AN.luego(at + 240, () => { AN.tiembla(".tlj", 0, 6, 260); if (puntas({ l: v.l, v: v.vd })[2] === 2) AN.chispas(AN.rect(".tlz"), ORO, { n: 26, r: 160 }); }); AN.ocupa(at + 460); };
  alta("tele", {
    n: "Teléfono malogrado", corto: "Teléfono malogrado", lema: "Dibuja, adivina y vuelve a dibujar", bg: MAR, fg: INK, card: [MAR, "#1F9CA6", INK], hat: "tele", fig: () => T(MOR, "ay", { hat: "tele", arms: "up" }), solo2: "Una frase pasa de mano en mano: uno la dibuja, el siguiente dice qué ve, y así.", guarda: 1, sintiempo: 1, pausa: 1, minp: 3, minr: 3, lee: 1100, final: 900, empieza: "Empezar", sintabla: 1, festeja: 1, tapa: "Que nadie más mire.", ver: v => ({ frase: "Elegir una frase", dibuja: "Ver qué dibujo", escribe: "Ver el dibujo" })[v.fase] || "Ver", barra: g => g.fase === "dibuja" && g.vi,
    mazo: () => { const L = []; while (L.length < 14) { const t = una(TELF); if (!L.includes(t)) L.push(t); } return L; }, local: () => ({ ini: S.grev || 0 }),
    conf: (c, a, mo) => ropt(a, "Tiempo para dibujar", "s", c.s, [[60, "60 s"], [90, "90 s"], [120, "2 min"]]) + (mo ? "" : ropt(a, "Pasos de cada frase", "p", c.p, [[4, "4"], [6, "6"], [12, "Todo el grupo"]])), res: c => `${c.s === 120 ? "2 min" : c.s + " s"} para dibujar, ${c.p === 12 ? "todo el grupo" : `${c.p} pasos`} por frase`,
    vestido: v => v.fase === "revela" || v.fin ? { bg: MAR, fg: INK, cls: "viaje", css: "", h: "" } : null,
    sub: v => v.fin ? "Fin del viaje" : v.fase === "frase" ? v.uno ? "La primera frase" : "Cada uno empieza una frase" : v.fase === "revela" ? v.uno ? "El viaje completo" : `Frase ${v.rc + 1} de ${v.n}` : `Paso ${v.paso} de ${v.T}`, ev: v => v.fase === "frase" ? "Empieza la frase" : v.fase === "revela" ? "" : `Paso ${v.paso} de ${v.T}`,
    son(v, x) {
      const e = v.ev, yo = e.id === x.yo; if (e.k === "paso" || e.k === "frase" || e.k === "cadena") { D.tt = ""; D.op = null; const q = $("#rgu"); if (q) q.value = ""; med.sucio = 0; }
      if (e.k === "frase") { SND.hoja(); E(180, "go"); } else if (e.k === "paso") { SND.vuelo(); E(180, "hoja"); if (!x.uno) buzz(40); } else if (e.k === "abre") { SND.hoja(); E(160, "go"); } else if (e.k === "listo") yo ? SND.guarda() : SND.corcho(); else if (e.k === "sigo") yo ? SND.hoja() : SND.tap();
      else if (e.k === "cadena") { v.rs ? SND.redoble(.5) : SND.aviso(); if (v.rs) E(480, "corona"); } else if (e.k === "muestra") { const q = v.l && v.l.at(-1); if (!q) return; if (q.k === "d") { SND.hoja(); if (!q.h) E(250, "grillos"); } else { E(60, "boing"); if (!q.t) E(300, "grillos"); } if (v.rs === v.nl) { if (v.jz) { E(520, "vuelo"); E(760, "redoble", .5); if (x.uno || v.turno === x.yo) buzz([0, 800, 50, 60, 50]); } else sella(v, 700); } } else if (e.k === "juicio") sella(v, 60);
    },
    mesa(v, x) {
      const mi = v.orden.includes(x.yo), ya = v.ya.includes(x.yo), k = clavem(v, x); hoja(x.uno ? "u" + S.grev : `${x.d.sala}/${x.d.ronda}`, "t" + v.paso, ""); if (D.co == null) { D.co = 0; D.gr = 12; }
      if (D.pk !== k) { D.pk = k; D.op = null; const t = ["frase", "dibuja", "escribe"].includes(v.fase) && mi ? media(k) : ""; if (v.paso % 2) { D.tt = ""; if (t && !L0.l.length) L0.l = enRaya(lee(t)); } else D.tt = t; }
      if (v.fase === "revela" || v.fin) return this.viaje(v, x);
      if (x.uno && v.turno !== x.yo) return `<div class="turn tlw">${T(GREEN, "yay", { arms: "up" })}<h1 class="big">¡Listo!</h1><p class="te">Pásale el celular a ${NOM(v.turno)}</p></div>`;
      if (!mi) return `${relo(v, x)}<div class="tlw2">${T(MOR, "side", { hat: "tele" })}${fila(v, x)}</div>${panel(miro(v), "tlp")}`;
      if (v.fase === "frase") {
        if (ya) return `${relo(v, x)}<div class="tlw2"><div class="tlg ini ${zt(D.tt)}"><small>Tu frase</small><b>${esc(dicho(D.tt) || "La elige la app")}</b></div>${fila(v, x)}</div>${panel(`<p class="tlq" role="status">${faltan(v, x)}</p><button class="btn white sm" data-a="tels">Cambiar mi frase</button>`, "tlp")}`;
        D.op = D.op || tres(); return `${x.uno ? "" : relo(v, x)}<div class="tlf"><div class="tlc">${T(MOR, "side", { hat: "tele", arms: "wave" })}<h1>Elige una frase o inventa la tuya</h1></div><div class="tlo">${D.op.map((t, n) => `<button class="btn white" data-a="teli" data-n="${n}">${esc(t)}</button>`).join("")}</div><button class="link" data-a="telo">Otras tres</button></div>${panel(caja(v, "O escribe la tuya", "Usar"), "tlp")}`;
      }
      if (v.fase === "dibuja") {
        if (x.uno && !v.vi) return `<div class="turn tlw">${T(SUN, "side", { hat: "boina", arms: "wave" })}<p class="te">Te toca dibujar</p><h1 class="big ${zt(v.tx)}">${cita(v.tx)}</h1></div>${panel(`<p class="tlq">Sin letras ni números. Tienes ${v.seg} segundos.</p>${bt({ a: "abre" }, "Empezar a dibujar")}`, "tlp")}`;
        return `${relo(v, x)}<p class="jpw tlx ${zt(v.tx)}">${esc(v.tx)}</p><div class="jcv"><canvas id="gcv" data-fl="tlhoja" width="1000" height="1000" class="${ya ? "" : "yo"}" aria-label="Tu dibujo"></canvas></div>${panel(ya ? `<p class="tlq" role="status">${faltan(v, x)}</p><button class="btn white sm" data-a="tels">Seguir dibujando</button>` : `${herr()}<button class="btn jac" data-a="telf">Listo</button>`, "jpp tlp")}`;
      }
      return `${x.uno ? "" : relo(v, x)}<div class="jcv tlv">${lamina(v.h, { t: 1, b: "Nadie dibujó nada: inventa qué era" })}</div>${panel(ya ? `<p class="tlm"><span>Tú viste</span><b>${esc(dicho(D.tt) || "Nada")}</b></p><p class="tlq" role="status">${faltan(v, x)}</p><button class="btn white sm" data-a="tels">Cambiar mi respuesta</button>` : `<p class="tlq">Escribe lo que está pasando aquí</p>${caja(v, "¿Qué ves?", "Enviar")}`, "jpp tlp")}`;
    },
    // El viaje se va mostrando de a uno: la frase, el dibujo que salió de ella y lo que alguien vio en ese dibujo
    viaje(v, x) {
      const c = v.fin ? v.album.at(-1) : { d: v.de, l: v.l, v: v.vd }, l = c.l, fin = v.fin || v.rs === v.nl, mia = x.uno || v.turno === x.yo; if (!l.length) return `<div class="turn tlw">${T(MOR, "yay", { hat: "tele", arms: "up" })}<h1 class="big">¡La frase llegó!</h1><p class="te">Pongan el celular al centro</p></div>${panel(bt({ a: "pasa" }, "Ver su viaje"), "tlp")}`;
      const fl = q => `tl${v.fin ? v.album.length - 1 : v.rc}-${l.indexOf(q)}`; let i = l.length - 1; while (i >= 0 && l[i].k !== "d") i--; const d = l[i], ar = i < 0 ? null : fin && l.at(-1).k === "a" ? l[0] : l.slice(0, i).reverse().find(q => q.k !== "d"), ab = i < 0 ? null : l.slice(i + 1).at(-1), n = v.fin ? null : v.nl - v.rs, ve = fin && l.length > 1 && !v.jz ? puntas(c)[2] : null, suya = x.uno ? NOM(c.d) : V(v.turno, x, "Tú", NOM(v.turno)); // al final, la última respuesta se compara con la frase original
      const caras = (q, k) => `<${q}${q === "button" ? ` data-a="telj" data-v="${k}"` : ""} class="v${k}">${T([RED, SUN, GREEN][k], ["ay", "side", "yay"][k], { arms: k > 1 ? "up" : "" })}<b>${VER[k][2]}</b></${q}>`;
      const b = v.fin ? tit("¡Se acabó!", "Juntando las hojas") : v.jz ? `<p class="tlq" role="status">${x.uno ? `${NOM(c.d)}, ¿cómo llegó tu frase?` : mia ? c.d === x.yo ? "¿Cómo llegó tu frase?" : `¿Cómo llegó la frase de ${NOM(c.d)}?` : `${NOM(v.turno)} decide cómo llegó`}</p><div class="tlv3 ${mia ? "" : "mira"}">${[2, 1, 0].map(k => caras(mia ? "button" : "span", k)).join("")}</div>` : v.ev.k === "juicio" ? `<div class="tlv3 ya"><p class="tlq tls3" role="status">${v.ev.id == null ? "" : `${rcara(x.uno ? c.d : v.turno, ["ay", "side", "yay"][ve], { cls: "av" })}<span>${suya} ${x.uno || v.turno !== x.yo ? "dice" : "dices"} que ${["se malogró", "llegó más o menos", "llegó intacta"][ve]}</span>`}</p>${mia ? bt({ a: "pasa" }, v.uno || v.rc === v.n - 1 ? "Ver el final" : "Siguiente frase") : ""}</div>` : mia ? bt({ a: "pasa" }, !n ? v.uno || v.rc === v.n - 1 ? "Ver el final" : "Siguiente frase" : l.at(-1).k === "d" ? "Ver su respuesta" : "Ver el dibujo") : `<p class="tlq" role="status">${NOM(v.turno)} va mostrando esta frase</p>`;
      return `<div class="tlh"><h2>${deq(c, x)}</h2><div class="tln">${Array.from({ length: v.fin ? l.length : v.nl }, (_, k) => `<i class="${k < l.length ? "on" : ""}"></i>`).join("")}</div></div><div class="tlj">${i < 0 ? globo(l[0], x, "gra", fl(l[0])) : `${ar ? globo(ar, x, "arr", fl(ar)) : ""}<div class="tld">${lamina(d.h, { t: l.at(-1) === d, b: `${NOM(d.id)} no dibujó nada` })}${d.h ? quien(d.id, x, hizo(d, x)) : ""}${ve == null ? "" : `<span class="tlz ${VER[ve][1]}">${VER[ve][0]}</span>`}</div>${ab ? globo(ab, x, "aba", fl(ab)) : `<div class="tlg aba esp">${v.sg != null && l.at(-1) === d ? `<small>${rcara(v.sg, "side", { cls: "av" })}${V(v.sg, x, "¿Qué viste?", `¿Qué vio ${NOM(v.sg)}?`)}</small>` : ""}</div>`}`}</div>${panel(b, "tlp")}`;
    },
    tras(v, x) {
      const e = v.ev; if (x.uno && v.fase === "dibuja" && v.vi && x.gm.ck === MO.tele.clave(x.gm.g)) reloj(x.gm); if (v.fase === "dibuja" && !(x.uno && !v.vi)) { repinta(); lapiz(() => tocado(v)); }
      const q = v.l && v.l.at(-1), nd = x.nue && AN.si() && (v.fase === "escribe" && v.h && e.k === "paso" ? v.h : x.uno && v.fase === "escribe" && v.h && D.vh !== v.h ? v.h : e.k === "muestra" && q && q.k === "d" && q.h) || (x.uno && AN.si() && v.fase === "escribe" && v.h && v.turno === x.yo && D.vh !== v.h ? v.h : null); if (nd) { D.vh = nd; traza(nd, v.fase === "escribe" ? 1100 : 1900); } pintaH();
      if (x.uno && $("#rgu") && v.fase === "escribe" && !D.foco) D.foco = 1; if (!x.nue || !AN.si()) return;
      const pop = (s, at = 0, d = 320) => AN.mueve(s, [{ scale: .3, rotate: "-5deg", opacity: 0 }, { scale: 1.07, rotate: "1.5deg", opacity: 1, offset: .65 }, { scale: 1, rotate: "0deg" }], { d, at, libre: 1 }), sube = (s, at = 0, d = 260) => AN.mueve(s, [{ opacity: 0, translate: "0 22px" }, { opacity: 1, translate: "0 0" }], { d, at, e: AN.SALE, libre: 1 });
      if (e.k === "frase") { AN.mueve(".tlc>svg", [{ translate: "0 40px", scale: ".7", opacity: 0 }, { translate: "0 -6px", scale: "1.05", opacity: 1, offset: .7 }, { translate: "0 0", scale: "1" }], { d: 340, libre: 1 }); [1, 2, 3].forEach(i => sube(`.tlo button:nth-child(${i})`, 90 + i * 70)); }
      else if (e.k === "paso" && !x.uno) { const vi = AN.prev("tlhoja"); if (vi && D.mio && D.mio.p === v.paso - 1) { AN.vuela({ h: `<canvas class="tlgh" width="500" height="500"></canvas>`, de: vi.r, a: { left: -vi.r.width - 30, top: vi.r.top + 34, width: vi.r.width, height: vi.r.height }, d: 330, alto: 10, llega: -10, cls: "tlvu", espera: 1 }); const c = [...document.querySelectorAll(".tlgh")].at(-1); if (c) papel(c, lee(D.mio.v)); } // la mía sale por el otro lado
        AN.mueve(".jcv>*", [{ translate: `${innerWidth}px 0`, rotate: "9deg" }, { translate: "-8px 0", rotate: "-1.2deg", offset: .75 }, { translate: "0 0", rotate: "0deg" }], { d: 400, libre: 1 }); if (v.fase === "dibuja") pop(".tlx", 200); else sube(".tlp>*", 160); } // la hoja llega de la mano de al lado
      else if (e.k === "abre") AN.mueve(".jcv canvas", [{ scale: .93, rotate: "-2deg", opacity: 0 }, { scale: 1.01, rotate: ".4deg", opacity: 1, offset: .7 }, { scale: 1, rotate: "0deg" }], { d: 240, libre: 1 });
      else if (e.k === "listo") { AN.brinca(`.ppx [data-q="${e.id}"] i`, 0, 12, 380); AN.mueve(`.ppx [data-q="${e.id}"] u`, [{ scale: 0, rotate: "-40deg" }, { scale: 1.4, rotate: "8deg", offset: .6 }, { scale: 1, rotate: "0deg" }], { d: 320, at: 60, libre: 1 }); if (e.id === x.yo) { if (v.fase === "dibuja") AN.mueve(".jcv canvas", [{ scale: 1 }, { scale: .95, offset: .4 }, { scale: 1 }], { d: 260, libre: 1 }); pop(".tlm b"); pop(".tlw2 .tlg"); } else AN.mueve(".tlq", [{ scale: 1.12 }, { scale: 1 }], { d: 220, libre: 1 }); }
      else if (e.k === "cadena") { if (v.rs) { sube(".tlh", 0); pop(".tlg.gra", 420, 420); AN.luego(560, () => AN.chispas(AN.rect(".tlg.gra"), ORO, { n: 18, r: 130 })); } }
      else if (e.k === "muestra" && q) {
        if (q.k === "d") { AN.mueve(".tld", [{ translate: "60px 30px", rotate: "7deg", opacity: 0 }, { translate: "-3px -3px", rotate: "-1deg", opacity: 1, offset: .7 }, { translate: "0 0", rotate: "0deg" }], { d: 320, libre: 1 }); AN.acomoda(0); AN.ocupa(q.h ? 1500 : 500); } else pop(".tlg.aba", 60, 380);
        if (v.jz) { // la frase original vuelve a ponerse encima, para comparar
          AN.mueve(".tlg.arr", [{ translate: "0 -120px", rotate: "-6deg", opacity: 0 }, { translate: "0 7px", rotate: "1deg", opacity: 1, offset: .7 }, { translate: "0 0", rotate: "0deg" }], { d: 380, at: 500, libre: 1 }); sube(".tlp .tlq", 700); [1, 2, 3].forEach(i => pop(`.tlv3>*:nth-child(${i})`, 760 + i * 80, 280)); AN.ocupa(700);
        } else if (v.rs === v.nl) estampa(v, 640);
      } else if (e.k === "juicio") { AN.acomoda(0); estampa(v, 0); }
    },
    deja: () => "Se pierde lo que va del viaje.", trofeo: () => `<div class="qcul pop">${T(MOR, "yay", { arms: "up", hat: "tele" })}</div>`, nadie: v => { const n = malas(v), t = (v.album || []).length; return t < 2 ? n ? "¡Se malogró!" : malas(v, 1) ? "Llegó más o menos" : "¡Llegó intacta!" : malas(v, 2) === t ? "¡Todas llegaron intactas!" : !n ? "¡Ninguna se malogró!" : n === t ? "¡Todas se malograron!" : `Se ${n > 1 ? "malograron" : "malogró"} ${n} de ${t}`; }, fin: v => (v.album || []).length > 1 ? "Toca una frase para ver su viaje" : "Toca la frase para ver su viaje",
    pie(v, x) { queueMicrotask(pintaH); return `<div class="tll">${v.album.map((c, k) => { const [a, z, ve, id] = puntas(c), d = [...c.l].reverse().find(q => q.h); return `<button data-a="telv" data-v="${k}"><span>${d ? lamina(d.h, { w: 220 }) : T(MOR, "meh")}</span><div><small>${deq(c, x)}</small><b>${esc(a)}</b>${ve === 2 && id ? `<em class="ok">Llegó intacta</em>` : z == null ? "<em>Nadie supo qué era</em>" : `<em class="${VER[ve][1]}">${esc(z)}</em>${ve ? `<u class="${VER[ve][1]}">${VER[ve][2]}</u>` : ""}`}</div>${I(IC.next || "M9 5l7 7-7 7", 24, INK)}</button>`; }).join("")}</div>`; },
    des: "Si alguien pierde la conexión, puede volver y seguir; mientras tanto, se envía lo que llevaba hecho.", sala: "De 3 a 12 personas. Cada una empieza una frase y todas las hojas viajan <b>a la vez</b>, así que nadie espera su turno. Al final, quien empezó cada frase muestra su viaje.", cel: "Sin internet. Una sola frase pasa de mano en mano, y antes de cada turno se tapa la pantalla. En la siguiente partida empieza otra persona.",
    how: [[() => T(MOR, "ay", { hat: "tele" }), "De qué trata", "Una frase viaja por el grupo, entre dibujos y respuestas, y casi nunca llega igual. No hay puntos: gana la risa."], [T(SUN, "side", { arms: "wave" }), "La frase", "Elige una de la app o <b>inventa la tuya</b>: algo que pasó en la familia, un chiste, lo que quieras."], [() => T(RED, "side", { hat: "boina" }), "Lee y dibuja", "Te llega una frase y la dibujas. No vale escribir letras ni números."], [T(BLUE, "side"), "Mira y responde", "Te llega un dibujo y escribes lo que ves. Tu respuesta es la frase que dibuja la siguiente persona."], [T(GREEN, "yay", { arms: "up" }), "El viaje", "Al final se ve paso a paso cómo cambió cada frase, y puedes compartirla como imagen."], [T(SUN, "yay", { arms: "up" }), "¿Se malogró?", "Lo que se dijo al final vuelve a quien empezó la frase, y esa persona decide: llegó <b>intacta</b>, <b>más o menos</b> o <b>se malogró</b>. Si dice lo mismo con otras palabras, vale."]]
  });
  return { llega, saluda, guarda, lee, foto, lienzo };
};

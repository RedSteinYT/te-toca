# Te Toca

Cuarenta y cinco juegos para reuniones familiares en un solo celular, o en varios a la vez.

**Jugar:** https://redsteinyt.github.io/te-toca/

Versión actual: **2.7.0**

- **De fiesta:** Charadas, Impostor, Bomba, Palabra prohibida, ¿Quién es más probable?, Trivia, Respuesta popular, Dos verdades y una mentira, Subasta, Lobo, Dibuja y adivina, y Teléfono malogrado.
- **Palabras:** Escalera, Seis intentos, Sopa de letras, ¡Al agua! y Tutti Frutti.
- **Rompecabezas:** Sudoku, Nonogramas, Conecta colores, Buscaminas, Fusión numérica, Rompecabezas deslizante, Atasco, Ordenar colores, Torre de Hanói y Secuencia.
- **Cartas:** Poker, La Burra, 8 locos, Blackjack, Ve a pescar y Casino.
- **Clásicos de mesa:** Misterio en la mansión, Ludo, Dados mentirosos, Bingo, Cuatro en línea, Reversi, Puntos y cajas, Muros, Batalla naval, Damas, Ajedrez y Backgammon.

Los juegos de mesa y de cartas también se pueden jugar contra la app.

En el inicio hay nueve categorías, cada una con su mascota, y un juego puede estar en varias. El interruptor **Todos** muestra la lista completa. El buscador no necesita internet, perdona los errores de dedo y entiende otros nombres: "Wordle" encuentra Seis intentos y "Clue", Misterio en la mansión. Los tres últimos juegos quedan siempre a la mano.

## Retos diarios

Escalera, Seis intentos, Sudoku, Sopa de letras, Nonogramas y Conecta colores tienen un reto por día, igual en todos los celulares. Cada día seguido suma a la racha, y con ella evoluciona todo lo del juego: la mascota, el fondo, su tarjeta en el inicio, la partida, el final y la imagen para compartir. Son ocho etapas: al empezar y a los 3, 7, 14, 30, 60, 100 y 365 días.

Si falta un reto, Te Toca lo recuerda al abrirse. En la campana del inicio, o en los ajustes de cada juego, se elige de qué juegos: el que no interesa no se nombra en la ventana ni en la notificación, y su racha no se toca. Quien quiera puede activar además la notificación: elige una hora en la misma campana (si no elige, las 7 p. m.) y la app calcula las demás, que salen solo si aún falta un reto y si valen la pena:

- **Las de en medio**, repartidas parejo entre su hora y las 10 p. m.: una si quedan 4 horas o más, dos desde 12 y tres desde 15. Quien elige las 6 a. m. recibe cinco como máximo (6, 10, 2, 6 y 10); a las 9 a. m. son cuatro, a las 3 p. m. tres y a las 7 p. m. dos.
- **"Antes de dormir"**, a las 10 p. m., si eligió una hora anterior.

Así, con las 9 a. m. son hasta tres (9, 3 y 10), con las 7 p. m. son hasta dos y con las 11 p. m. es una sola. Al cumplir los retos o tocar "Hoy no", ese día no llega ninguna más. **Nunca llegan varias a la vez**: en cada hora sale una sola por celular, aunque falten muchos retos. Manda el de la racha más larga, los demás van nombrados en el texto, y si la anterior sigue ahí, la nueva la reemplaza. El servidor de `avisos/` guarda únicamente la dirección del celular, sus horas y si ya cumplió ese día: qué juegos eligió, el nombre del juego, la racha y el dibujo los pone el propio celular.

## La melodía

Al tocar el logo o a las mascotas del inicio suena la melodía de Te Toca: "¡Te TO-ca!" y dos palmas. Las mascotas saltan cada nota y chocan las manos en las palmas. Mientras suena no se encima otra, y se apaga al entrar a un juego, al silenciar o al salir de la app. En una fiesta suena la de esa fiesta.

Está escrita como notas en `app/fiesta.js` (`TEMA`): no hay archivo de audio y funciona sin internet. El baile sale de esas mismas notas (`baila`, en `app/app.js`), así que si cambia la melodía, cambia con ella. Se revisa con `python3 pruebas/tema.py`.

El sonido de la notificación lo elige cada celular: las páginas web no pueden cambiarlo.

## Festividades

Dieciséis fechas al año, Te Toca se viste de fiesta. En las grandes cambia todo: el logo, los personajes, el paisaje del inicio, los colores de los menús, el confeti y una tonada al tocar el logo. En las chiquitas, solo la "o" del logo y una cinta.

| Fiesta | Cuándo |
|---|---|
| Bajada de Reyes | 4 al 6 de enero |
| Aniversario de Lima (chiquita) | 18 de enero |
| Día del Pisco Sour (chiquita) | primer sábado de febrero |
| San Valentín | 12 al 14 de febrero |
| Carnaval | del domingo al martes de Carnaval, según la Pascua |
| Pascua | sábado y domingo de Pascua |
| Día de la Madre | del viernes al segundo domingo de mayo |
| Día del Padre | del viernes al tercer domingo de junio |
| Inti Raymi y San Juan | 22 al 24 de junio |
| Día del Ceviche (chiquita) | 28 de junio |
| Fiestas Patrias | 23 al 29 de julio |
| Día del Niño | del viernes al tercer domingo de agosto |
| Primavera | 21 al 23 de septiembre |
| Halloween y Canción Criolla | 29 al 31 de octubre |
| Navidad | 1 al 25 de diciembre |
| Año Nuevo | 30 de diciembre al 2 de enero |

Las fechas se calculan solas para cualquier año. Es solo adorno: las partidas, los botones y los datos guardados no cambian, y el resto del año la app se ve como siempre. Para ver una sin esperar su día se agrega al link, por ejemplo `?fiesta=navidad`.

## Poker contra la app

En Poker, "Un celular" tiene dos formas de jugar: **Entre nosotros**, la de siempre, y **Contra la app**, para practicar o pasar el rato. La segunda usa fichas de mentira (todos empiezan con 1,000) y no toca nada de lo real: ni el historial, ni las cuentas por pagar, ni la partida que haya en curso, ni los montos elegidos.

- De 1 a 5 rivales y tres niveles. Se puede ver la probabilidad de ganar, para aprender.
- **Con final:** quien se queda sin fichas sale, y las ciegas suben cada 6 rondas, hasta que quede uno. **Sin final:** quien se queda sin fichas recibe otras 1,000.
- Los rivales no hacen trampa: deciden solo con sus dos cartas y las de la mesa. Imaginan cientos de manos posibles, comparan su probabilidad con lo que cuesta pagar, y cada uno tiene su estilo (Chela finge más, Beto casi nunca).

Está en `app/poker-solo.js`, encima de las mismas reglas de `poker-motor.js` y `baraja.js`. La partida se guarda en `S.gm`, como los demás juegos de mesa; lo real vive en `S.pk`. Por dentro, 1 ficha es 0.01, para que todo reparto quede en fichas enteras. Se revisa con `node pruebas/poker_solo.js` (reglas y niveles) y `python3 pruebas/poker_solo.py` (pantallas, y que lo real quede idéntico).

## Espejo y escalera en 8 locos

Son dos reglas opcionales, apagadas de entrada, que se acuerdan antes de repartir. Están en `motores.js` (`locos`, ajuste `ee`).

- **Espejo:** dos o más cartas del mismo número en un solo turno, en el orden que elija quien las tira.
- **Escalera:** tres o más seguidas del mismo palo, de menor a mayor. El as va antes del 2 o después de la K, sin dar la vuelta.
- **La primera** tiene que ir con la de la mesa. **Ninguna hace su efecto** y sigue el palo de la última.
- **Con un castigo encima** no valen: se responde con una sola Q o K.
- **Si terminan en especial** (2, 8, J, Q o K) y no quedan cartas, no se gana: se roba otra.

En la mano, las cartas que pueden salir con otras se ven dobles. Al tocar una se levanta y muestra con cuáles sigue; las demás salen de un toque, como siempre. `python3 pruebas/locos.py` lo juega con el dedo y en sala.

## Backgammon

Una carrera de a dos con 15 fichas cada uno. Las reglas y la app rival están en `motores.js` (`backgammon`), y las pantallas en `app/backgammon.js`.

- **El tablero va de pie,** para que las fichas se vean y se toquen bien en un celular. Cada quien ve su casa abajo a la derecha; entre dos con el mismo celular, no gira.
- **Reglas:** para empezar cada uno tira un dado y sale el mayor con los dos. Hay que usar todos los dados que se pueda y, si solo entra uno, el mayor. Con dobles se juega cuatro veces. Una ficha sola se come y va a la barra, y hay que entrarla antes de mover otra. Se sacan fichas cuando las 15 están en casa. Ganar sin que el rival saque ninguna es gammon, y backgammon si además le queda una en la barra o en la casa contraria. No tiene el dado de apuestas.
- **Al tocar una ficha se marcan todos los lugares a donde llega,** también usando varios dados seguidos. Si solo hay uno, va de un toque. Hasta tocar "Listo" se puede deshacer.
- **La app** tiene tres niveles. El difícil mira además qué puede contestar su rival con cada tirada.
- **En sala** juegan dos y los demás miran.

`python3 pruebas/backgammon.py` lo juega tocando. En `servidor/motores-prueba.js`, las jugadas posibles de miles de tiradas se comparan con las de otra versión de las reglas escrita aparte.

## Casino

El juego de cartas, no la sala de juegos: con las cartas de la mano se recogen las de la mesa. De 2 a 4 personas, cada quien por su cuenta. Las reglas están en `motores.js` (`casino`) y las pantallas en `app/casino.js`.

- **Reglas:** una carta se lleva las de su mismo número y las que suman ese número. J, Q y K solo se llevan una figura igual, de a una. Quien no se lleva nada deja una carta en la mesa. Lo que queda al final es de quien se llevó algo por última vez.
- **Armar montones** es sumar una carta de la mano a las de la mesa para recogerlas en otro turno. Hay que tener la carta que los recoge, cualquiera con ese número se los puede llevar, y uno de un solo grupo se puede subir de número con una carta de la mano. Con un montón propio en la mesa no se puede dejar cartas. Se puede jugar sin esta parte.
- **Puntos de cada ronda:** más cartas 3, más espadas 1, 10 de diamantes 2, 2 de espadas 1, cada as 1 y cada barrida 1. En cartas y espadas, un empate no da puntos. Se juega a una ronda, a 11 o a 21; si hay empate en la meta, se juega otra ronda.
- **Al elegir una carta, la app marca lo más que se puede llevar.** Tocando la mesa se cambia. Si no se puede, dice por qué.
- **Al terminar cada ronda sale la cuenta,** renglón por renglón.

`python3 pruebas/casino.py` lo juega tocando, contra la app, pasando el celular y en sala.

## Ve a pescar

Se piden cartas para juntar grupos de cuatro iguales. De 2 a 6 personas, con las reglas en `motores.js` (`pesca`) y las pantallas en `app/pesca.js`.

- **Reglas:** se reparten 7 cartas con 2 o 3 personas, y 5 con más. En tu turno le pides a alguien un número que ya tengas. Si lo tiene, te da todas las de ese número y vuelves a pedir; si no, sacas una carta del mar y pasa el turno, salvo que salga justo el número que pediste. Quien se queda sin cartas saca una mientras haya en el mar. Gana quien junta más de los 13 grupos, y puede haber empate.
- **Lo que se dice va en globos** y cada jugada se ve entera: la pregunta, la respuesta y el anzuelo que baja al mar. El turno cambia a la vista recién cuando termina.
- **La app no hace trampa:** solo usa lo que se dijo en voz alta, y a veces se le olvida algo.
- **A nadie le llega una carta ajena:** en sala, los demás solo saben que alguien pescó.

`python3 pruebas/pesca.py` lo juega tocando, contra la app, pasando el celular y en sala.

## Reversi

Un tablero de 8 × 8 y fichas de dos caras: la negra duerme y la blanca está despierta. Las reglas y la app rival están en `motores.js` (`reversi`), y las pantallas en `app/reversi.js`.

- **Reglas:** empiezan las negras con cuatro fichas cruzadas en el centro. Cada ficha tiene que encerrar al menos una rival en línea recta, en cualquiera de las ocho direcciones, y todas las encerradas se voltean. Quien no puede jugar pasa solo; si nadie puede, se cuentan las fichas y puede haber empate.
- **Las casillas que sirven** siempre están marcadas, con el color de quien juega. La barra de arriba muestra cuánto tablero tiene cada uno y cuánto falta por llenar.
- **La app** tiene tres niveles. El difícil mira varias jugadas adelante, cuida las esquinas y juega perfecto las últimas diez.
- **En sala** juegan dos y los demás miran.

`python3 pruebas/reversi.py` lo juega tocando, con un celular y en sala. En `servidor/motores-prueba.js` las jugadas se comparan con los conteos conocidos del juego.

## Respuesta popular

Todos responden la misma pregunta con una sola palabra, en secreto, y cada quien gana un punto por cada persona que puso lo mismo. Las reglas están en `motores.js` (`popular`) y las 305 preguntas en `app/popular.js`.

- **Las palabras** están en `app/palabrero.js`: más de 45 000 formas con sus tildes, en 105 KB comprimidos. Si lo que alguien escribe no está, propone hasta tres parecidas por cómo suenan y cómo se escriben ("sebolla", "refrijerador", "bentana"). Nunca propone groserías, y siempre deja mandar la palabra tal cual.
- **Dos respuestas son la misma** aunque cambien las tildes, el plural o el diminutivo, o si son dos nombres de lo mismo (la lista `IGUAL`: refri y refrigeradora). Lo demás lo decide el grupo: en sala se vota y el empate es no; en un celular se unen las dos y listo.
- **Una pregunta nueva** tiene que tener muchas respuestas posibles de una palabra, ninguna obvia, y no hablar de nadie de la mesa.

`node pruebas/popular.js` mide las sugerencias y juega miles de partidas.

## Teléfono malogrado

Una frase viaja de mano en mano: uno la dibuja, el siguiente escribe lo que ve en ese dibujo, el siguiente dibuja eso, y así. No hay puntos: al final se ve paso a paso cómo cambió. Las reglas están en `motores.js` (`tele`) y las frases y pantallas en `app/telefono.js`.

- **En sala** hay una frase por persona y todas viajan a la vez, así que nadie espera su turno. A nadie le toca dos veces la misma. **En un celular** hay una sola, y cada partida la empieza otra persona.
- **Los pasos son siempre pares**, para que cada viaje termine en palabras. Con un grupo par, cada quien dibuja su propia frase; con uno impar, la dibuja la siguiente persona.
- **Quien empezó la frase decide cómo llegó**: lo último que se dijo vuelve a esa persona, junto a la frase original, y elige intacta, más o menos o se malogró. La app no compara palabras, porque dos frases distintas pueden decir lo mismo. Solo si esa persona no contesta en un minuto se compara letra por letra, para que la partida siga.
- **Las frases** salen de una lista escrita a mano y de piezas que se combinan (quién, qué hace, dónde): más de 400 000. También se puede escribir una propia.
- **Los dibujos** se guardan en pocas letras (`guarda` y `lee`): se quitan los puntos que no cambian la forma y cada uno se anota como distancia al anterior. Un dibujo normal pesa menos de 3 KB y nunca pasa de 9.
- **En sala, los dibujos viajan aparte** del estado de la partida: a cada celular le llega cada uno una sola vez, y solo cuando le toca verlo. Todos guardan una copia cifrada de cada dibujo; si el servidor se reinicia, se los devuelven.

`node pruebas/telefono.js` juega miles de partidas y `python3 pruebas/tele.py` las juega en celulares de verdad.

## Sudoku

El de siempre, de 9 por 9. Las reglas están en `motores.js` (`sudoku`), los tableros en `sudokus.js` y las pantallas en `app/sudoku.js`.

- **Un celular:** es para una persona. El reto del día, o tableros libres en tres niveles, con notas a lápiz, tres pistas y tres errores como máximo (o sin límite).
- **El reto del día** es fácil, y un poco más difícil los martes, jueves y sábados. No tiene pistas y al tercer error se acaba.
- **En sala** es una carrera: todos resuelven el mismo tablero y se ve cuánto lleva cada quien, no qué puso. Un error congela 10 segundos. Cuando alguien termina, a los demás les quedan 3 minutos.
- **Todos los tableros tienen una sola solución y se resuelven sin adivinar.** Salen de 390 bases medidas por las técnicas que piden: el fácil se completa número por número; en el medio, a veces hay que descartar una fila mirando un cuadro; el difícil pide pares, tríos y más. De cada base salen millones de tableros distintos al cambiar los números entre sí, mover filas y columnas o girarla, sin que cambie la dificultad.
- **La solución no viaja a los celulares** hasta que termina la carrera.

`node pruebas/sudoku.js` comprueba los tableros y juega miles de partidas, y `python3 pruebas/sudoku.py` lo juega en celulares de verdad.

## Sopa de letras

Una lista de palabras escondidas entre letras, siempre en línea recta. Las reglas están en `motores.js` (`sopa`), los temas en `sopas.js` y las pantallas en `app/sopa.js`.

- **Un celular:** es para una persona. El reto del día, o sopas libres con el nivel y el tema que se elijan, y tres pistas que marcan dónde empieza una palabra.
- **Los niveles:** en el fácil las palabras van hacia la derecha o hacia abajo; el medio suma las diagonales, y en el difícil también pueden estar al revés.
- **El reto del día** es fácil los lunes, medio de martes a viernes y difícil el fin de semana. Cada día trae otro tema, y en algunas fechas es el de la fiesta: Navidad, Año Nuevo, Fiestas Patrias y otras.
- **En sala** todos buscan en la misma sopa y quien encuentra una palabra se la queda, con su color. Gana quien junta más. Si dos marcan la misma a la vez, el servidor se la da a quien llegó primero.
- **Dónde está cada palabra no viaja a los celulares** hasta que alguien la encuentra.
- **59 temas y más de mil palabras** escritas a mano. Cada palabra está una sola vez en su sopa, y ninguna sopa forma groserías en ninguna dirección: si salen por casualidad, se cambian esas letras.

`node pruebas/sopa.js` revisa miles de sopas y juega miles de partidas, y `python3 pruebas/sopa.py` la juega con el dedo en celulares de verdad.

## Puntos y cajas

Una hoja de cuaderno llena de puntos: en cada turno se raya entre dos vecinos, y quien pone el cuarto lado se queda con la caja y juega otra vez. De 2 a 4 personas y en tres tamaños. Las reglas están en `motores2.js` (`cajas`) y las pantallas en `app/cajas.js`.

- **La app** tiene tres niveles. El difícil cuenta las filas de cajas que quedan, regala siempre la más corta y calcula entero el final.
- **Empate:** si dos o más juntan las mismas cajas, comparten la victoria.

## ¡Al agua!

El ahorcado, pero mojado: cada letra equivocada revienta un globo y al sexto hay chapuzón. Las reglas y las 750 palabras de la app están en `motores2.js` (`agua`) y las pantallas en `app/agua.js`.

- **Yo solo:** la app esconde una palabra y dice de qué trata.
- **Un celular:** una persona escribe la palabra a escondidas y las demás dicen letras por turnos. Quien acierta sigue; quien falla pierde un globo y pasa. El punto es de quien la completa.
- **En sala**, de 2 a 5 personas: una pone la palabra y las demás la adivinan a la vez, cada una en su celular. Un punto por sacarla y otro por ser la primera; quien la puso gana uno por cada persona que se cae. Hay 45 segundos para escribirla y 90 para adivinarla, para que nadie espere mucho.
- **La palabra** acepta solo letras, con sus tildes y su ñ, que es una letra aparte. La pista no puede decir la palabra.
- **La palabra no viaja a los celulares** de los demás hasta que termina la ronda, y de los otros se ven los globos, no las letras.

## Buscaminas

Una luna llena de casillas, con minas escondidas. Las reglas están en `motores2.js` (`minas`) y las pantallas en `app/minas.js`.

- **Nunca hay que adivinar.** El primer toque abre siempre un claro, y cada tablero se comprueba antes de salir: se puede limpiar entero solo pensando.
- **En sala** es una carrera: el mismo tablero para todos, pisar una mina congela 10 segundos y gana quien lo limpia primero.
- **Un celular, entre varios,** es al revés: por turnos se *buscan* las minas. Quien encuentra una suma y sigue; gana quien junta más.
- **Dónde están las minas no viaja a los celulares** hasta el final.

## Fusión numérica

Fichas que se deslizan todas a la vez: dos iguales que chocan se juntan en la siguiente, y la meta es 2048, aunque se puede seguir. En tablero de 4 × 4 o de 5 × 5. Las reglas están en `motores2.js` (`fusion`) y las pantallas en `app/fusion.js`. **En sala** juegan todos a la vez durante 2, 3 o 5 minutos, con las mismas fichas nuevas para cada quien, y gana el que hace más puntos.

## Secuencia

Un coro de cuatro personajes canta una serie de colores y hay que repetirla. Las reglas están en `motores2.js` (`simon`) y las pantallas en `app/secuencia.js`. Solo, la serie crece y se acelera. Entre varios, cada quien la repite entera y le agrega uno: quien falla sale, y gana el último que queda. Se puede apagar la repetición para jugar de memoria.

## Los que se juegan al toque

Torre de Hanói, Rompecabezas deslizante, Nonogramas, Atasco, Conecta colores y Ordenar colores. En estos seis importa que la pieza siga al dedo, así que en una sala el celular no espera al servidor: juega con las mismas reglas y le manda las jugadas en tandas, y el servidor las repite y decide. Lo común está una sola vez: `rompe` en `motores2.js` y `pista` en `app/carrera.js`. Todos se pueden deshacer y reiniciar, con dos salvedades: en el reto del día no se deshace, y en Nonogramas no hay «Deshacer» porque se borra con el dedo.

- **Torre de Hanói** (`app/hanoi.js`): de 3 a 8 aros, con el mínimo de movimientos a la vista.
- **Rompecabezas deslizante** (`app/desliza.js`): de 3 × 3, 4 × 4 o 5 × 5, con números o con uno de cincuenta dibujos propios, que están en `app/dibujos.js`. Al tocar una pieza se corren también las que estén en medio. Todo tablero tiene arreglo. Para agregar un dibujo: ponerlo al final de `dibujos.js`, subir `DIB` en los dos `motores2.js` y correr `python3 pruebas/dibujos_desliza.py hoja`, que comprueba que ninguna pieza se confunda con otra.
- **Nonogramas** (`app/nonogramas.js`): trescientos dibujos propios: 80 de 5 × 5, 130 de 10 × 10 y 90 de 15 × 15. Hay tres herramientas: Pintar, Descartar y Borrar; reiniciar pregunta antes si ya hay algo hecho. Cada uno tiene una sola solución y sale sin adivinar. **Al resolverlo se vuelve un pixel art**, casilla por casilla, y sale su nombre; en sala lo ve quien ya terminó. Qué casillas se pintan está en `tableros.js` y con qué colores, en `app/pixeles.js`, con el mismo nombre y en el mismo orden: `construir.py` no publica si a uno le falta el suyo.
- **Nonogramas a color:** se elige en los ajustes, también en sala. Se pinta todo lo que no es fondo, cada pista lleva su color y dos bloques de distinto color pueden ir pegados. Los tonos parecidos se juntan en uno para que se distingan (`U` y `C`, en `pixeles.js`), y al final el dibujo sale con todos sus tonos. No sirven todos: `C` lleva un guion en los que pedirían adivinar o tendrían demasiadas pistas para la pantalla. Quedan 68 de 5 × 5, 91 de 10 × 10 y 46 de 15 × 15, y `pruebas/motores2.js` los resuelve uno por uno con esas reglas. El reto del día sigue siendo el clásico, y el mejor tiempo a color va aparte.
- **Atasco** (`app/atasco.js`): hay que sacar el taxi de un estacionamiento de 6 × 6. Son 300 tableros en tres niveles, y de cada uno se sabe el mínimo de jugadas.
- **Conecta colores** (`app/conecta.js`): unir cada par sin cruzar los caminos y llenando todo el tablero, de 5 × 5 a 8 × 8. Una sola solución por tablero.
- **Ordenar colores** (`app/tubos.js`): dejar en cada frasco los caramelos de un color, con 5, 7 o 9 colores. Se comprueba que cada tablero se puede ordenar antes de darlo.

**En sala** son carreras: Atasco, Conecta, Ordenar y los nonogramas de 5 × 5 se corren a tres tableros. La solución no viaja a los celulares hasta el final. En Conecta y Ordenar, cada color lleva además su figura: nadie depende de distinguir bien los colores.

Los tableros ya hechos están en `tableros.js`. Una parte de ellos se voltea o cambia de colores al salir, para que no se repitan. En Nonogramas y en el Deslizante, además, **ninguno se repite hasta que salen todos** (`saca` en `motores2.js`): los que ya salieron los recuerda el celular y, en una sala, la sala. En Nonogramas, cuando uno vuelve a salir, viene volteado respecto a la última vez (`otroLado`), para que no se resuelva de memoria. En el reto del día el orden sale de multiplicar la fecha por 11 (10 × 10) o por 7 (15 × 15): si cambia la cantidad de dibujos, ese número no puede compartir divisores con ella, y el cambio debe empezar en una fecha futura (`deDia`).

`python3 pruebas/tacto.py` los arrastra con eventos táctiles de verdad, no con el mouse: un tablero donde se desliza el dedo necesita `touch-action: none`, o el celular se queda con el gesto.

## Muros

Cada quien quiere llegar al lado de enfrente, y en cada turno avanza una casilla o pone un muro para alargarle el camino a otro. De 2 personas, con 10 muros cada una, o de 4, con 5. Las reglas están en `motores2.js` (`muros`) y las pantallas en `app/muros.js`.

- **Nunca se encierra a nadie:** un muro solo se puede poner si a todos les queda un camino hasta su meta.
- **Frente a frente** se salta por encima; si detrás hay un muro o el borde, se pasa por el costado.
- **La app** tiene tres niveles, y en todos reparte muros y pasos (`busca` y `piensa`, en `motores2.js`). Un muro guardado vale más mientras menos quedan (`guarda`), y poner más de dos seguidos le cuesta: así no los suelta todos de golpe. De a dos, el difícil piensa varias jugadas adelante, con un tope de un tercio de segundo por turno. `pruebas/motores2.js` cuenta cuántos pone y cuántos seguidos.
- **En sala**, cada quien ve el tablero desde su lado, con su meta arriba. Si en la sala hay tres, juegan dos y el otro entra en la siguiente.

## Dos verdades y una mentira

Una persona cuenta tres cosas de su vida y las demás buscan la inventada. De 3 a 10 personas. Las reglas están en `motores2.js` (`verdades`) y las pantallas en `app/verdades.js`.

- **En sala** todos las escriben a la vez y salen de una en una, revueltas. Cuál es la mentira no viaja a ningún celular hasta que votan todos.
- **Con un celular** se cuentan en voz alta: quien cuenta marca a escondidas cuál es falsa y el celular pasa para votar en secreto.
- **Los puntos:** uno por descubrir la mentira, y uno para quien contó por cada persona que engañó.

## Subasta

Sale un tema y la mesa ofrece en voz alta cuántas cosas puede decir. Cuando nadie sube, alguien reta con «¡Dilas!» y corre el tiempo: si las dice, el punto es suyo; si no, de quien lo retó. Las reglas están en `motores2.js` (`subasta`) y las pantallas y los temas en `app/subasta.js`. Se juega con **un celular en medio de la mesa**, de 2 a 10 personas, y **no tiene salas** (`sinsala`): no necesita invitaciones ni pantalla de carga.

## Tutti Frutti

Una letra, seis categorías y ¡Stop! Las reglas están en `motores2.js` (`tutti`) y las pantallas en `app/tutti.js`.

- **En sala**, de 2 a 10 personas, cada quien escribe en su celular. Quien llena las seis puede parar, y a los demás les llega lo que alcanzaron a escribir. Después se revisa: una palabra se tacha si más de la mitad de los otros la pone en duda.
- **Con un celular** se juega en papel: la app gira la letra, toma el tiempo y, tras cada ronda, cada quien suma lo suyo y se anota solo el total. Son 3, 5 u 8 rondas, o hasta que alguien toque Terminar.
- **Los puntos:** 10 si nadie más la puso, 5 si se repite y 0 si está vacía o no vale. Un artículo adelante no estorba: "la mesa" va con M. Un plural y su singular cuentan como la misma palabra.

## Carreras en sala

En los juegos que se resuelven solos, una sala es una carrera: el mismo tablero para todos, se ve cuánto lleva cada quien y nunca qué hizo. Hay un tiempo máximo por tablero, y **cuando alguien termina, a los demás les quedan 3 minutos**. Lo común está una sola vez: las reglas en `motores2.js` (`carrera`) y las pantallas en `app/carrera.js`. Un juego nuevo solo dice cuánto lleva cada quien y cuánto falta.

`node pruebas/motores2.js` juega miles de partidas de los juegos de `motores2.js` y `python3 pruebas/nuevos.py` los juega en celulares de verdad.

## Modo noche

Al final del inicio, en **Apariencia**, hay un cielo con tres partes iguales: el sol, mitad y mitad, y la luna. El elegido está despierto. De fábrica está en el del medio, que sigue al celular: se oscurece cuando el celular pasa a modo oscuro. Al cambiarlo, la noche se abre como un círculo desde el botón.

De noche nada cambia de sitio ni de tamaño: solo los colores.

- **`app/noche.css`** son los mismos estilos de `app/app.css`, en el mismo orden, con los colores de noche. La escribe `noche.py`: no se edita a mano. Lo que necesita un toque especial va en `noche-extra.css`. De día está apagada entera, así que el diseño de siempre no puede cambiar por culpa de la noche.
- **`app/noche.js`** se ocupa de los colores que cada pantalla trae escritos: fondos, tarjetas y botones. Baja la luz y conserva el tono. El amarillo se corre hacia el ámbar, porque oscurecido se ve verdoso.
- **Las cartas, los tableros y el papel de dibujo siguen claros**, un poco más suaves: así se reconocen.
- **Las 16 festividades** también anochecen. En las tres pequeñas, que no traen disfraz, la mascota azul conserva su gorro de dormir.
- **El gorro y los disfraces** se quedan puestos mientras bailan. Lo comprueba, cuadro por cuadro, `python3 pruebas/gorros.py`: va después de tocar un gorro, un disfraz, el baile o una fiesta.
- **La barra de botones de Android** es azul de noche siempre (`BARRA`, en `construir.py`). Android la copia del manifiesto al instalar y acepta un solo color: no puede cambiar entre el día y la noche, y una clara se vería mal de noche. Quien ya tenía la app instalada la recibe cuando Chrome la actualiza: con la app cerrada, cargando y con wifi. Se puede apurar en `chrome://webapks`.
- **Las imágenes que se comparten** son siempre las de día.

Después de tocar los estilos: `python3 noche.py`. Si se olvida, `construir.py` no arma la página.

## Sin internet

La página se guarda completa en el celular la primera vez que se abre. Desde entonces, todo lo que se juega con un solo celular funciona sin conexión.

## Instalar

El botón **Instalar** del inicio deja Te Toca entre las apps del celular, en Android (Chrome) y en iPhone (Safari). Es la misma página: se abre desde su ícono, a pantalla completa, y se actualiza sola. En Android, el gesto de volver funciona como en cualquier app.

## En una computadora

Te Toca está pensado para el celular y se maneja con el dedo. En una computadora o una tele, la página muestra un QR para seguir en el celular; si el link era de una sala, el QR lleva a esa misma sala. En tabletas funciona normal.

En una fiesta, lo primero que se ve es el saludo en grande, con las letras y los dibujos de esa fiesta y la firma de RedStein. Debajo del texto van siempre los créditos (YouTube, TikTok y GitHub), que salen de la misma lista que los del inicio (`REDES`, en `app.js`). `python3 pruebas/pc.py` revisa las 16 fiestas, de día y de noche, en varios tamaños de ventana.

## Salas con varios celulares

Todos menos Charadas, Bomba, Palabra prohibida y Lobo se pueden jugar en una sala: cada persona usa su celular y entra con un QR o un código de 4 letras.

- **La partida no depende del celular de nadie.** Si quien creó la sala cierra la app, el juego sigue y otra persona pasa a administrar.
- **El servidor decide.** Reparte, saca los dibujos y valida al ganador. Cada celular recibe solo sus propios cartones.
- **Sobrevive a reinicios.** No usa base de datos. Cada celular guarda una copia de la partida cifrada con AES-256-GCM, que solo el servidor puede abrir. Si se reinicia o se duerme, esa copia revive la sala.
- **Límites.** Tamaño y cantidad de mensajes, jugadores por sala y validación de cada acción.

### Reacciones

La carita de la barra de arriba abre la bandeja: tres reacciones que son **solo de ese juego**, trece que sirven en cualquiera (cinco para felicitar, siete para molestar un poquito) y "¡Te toca!", para despertar a quien demora. Cada una es una calcomanía con la mascota de quien la manda, su gesto, lo que grita y su sonido. Va para todos o para una persona, sale un par de segundos sobre la ficha de quien reacciona y no bloquea nada. A quien va dirigida le sale más grande y le vibra.

- **Se pueden repetir.** Al mandar una, el botón de arriba se vuelve esa misma por unos segundos: cada toque la manda otra vez, a la misma persona. Se cuentan (×2, ×3…) y cada una suena un poquito más aguda.
- **No tocan la partida.** Viajan aparte, en un mensaje `re`, y no se guardan. Un celular sin actualizar ignora las que no conoce.
- **Límites.** Una cada 1.1 segundos por persona (el servidor acepta hasta una cada 0.7, por si la señal las junta) y diez cada dos segundos por sala. En Dibuja y adivina, quien dibuja no puede reaccionar mientras dibuja.
- **¡Te toca!** El servidor sabe a quién espera la mesa y desde cuándo (`esperan`, en `servidor/reacciones.js`). Se enciende a los 20 segundos, una llamada por minuto. En el celular de esa persona canta el gallo, vibra y se sacude la pantalla; si lo tenía guardado, la ve al sacarlo. Un juego nuevo no tiene que hacer nada: se usa `quien`, de su motor.
- **Cada color tiene su voz**: la misma, un poquito más grave o más aguda. Mientras alguien habla, los efectos bajan para que se entienda.
- **Se pueden callar o apagar** en la misma bandeja, sin tocar los sonidos del juego.

La bandeja y las calcomanías están en `app/reacciones.js`; los dibujos y los sonidos, en `app/gestos.js`; cómo se mueve cada pieza, en `app/gestos.css`; y lo que dicen, en `app/voces.mp3`. Los tres últimos se traen recién al entrar a una sala, y sin internet ya están guardados. Se revisan con `python3 pruebas/reacciones.py`, `python3 pruebas/gestos.py` y `node servidor/reacciones-prueba.js`.

#### Las tres reacciones de cada juego

**Todo juego nuevo que tenga sala trae las suyas, o `construir.py` no deja publicar.** Son tres, solo de ese juego: algo que se diría jugándolo, para celebrar o para molestar con cariño. No sirven las que valdrían en cualquier otro.

1. **El dibujo.** En `SOLO`, en `gestos.js`: `juego: [ [nombre, lo que grita, c => dibujo], … ]`. `c` es el color de quien la manda. Se arma con las piezas de arriba del archivo: la mascota (`M`), los objetos del juego (`O`, los mismos de sus invitaciones) y las figuras. Cada parte que se mueve va dentro de `G("movimiento", …)`. Quieto ya tiene que verse completo.
2. **El movimiento.** Si ninguno de los que hay en `gestos.css` sirve, se agrega ahí `.gva .g-nombre`.
3. **El sonido.** En `D`, con la clave `juego1`, `juego2` y `juego3`. Uno propio para cada una, de menos de dos segundos y medio.
4. **Lo que dice, si dice algo.** Las palabras son una voz de verdad convertida en criatura: aguda, un poquito acelerada y cantadita, tipo Minion; nunca armadas con sonidos, porque no se entienden. Esa voz base la eligió RedStein y es la de toda frase nueva; solo un personaje que lo pida lleva otra (`voz=viejito`, por ejemplo). `python3 pruebas/voces.py juego1 "¡La frase!"` la graba varias veces, la pasa por un reconocedor de voz y se queda con la toma más clara; `python3 pruebas/voces.py junta` la suma a `app/voces.mp3`; en `D` se llama con `dice("juego1", segundo)`, y `python3 pruebas/voces.py revisa juego1` comprueba que se entienda con los efectos encima. Lo escrito y lo dicho tienen que coincidir. Si no se entiende, mejor sin palabras y con un sonido más marcado.
5. **El volumen.** `python3 pruebas/gestos.py --niveles` empareja el de todas y lo anota en `NIV`. Después, sin nada, comprueba que ninguna falle, sature o se parezca demasiado a otra.
6. **Mirarlas.** `python3 pruebas/gestos.py juego` las dibuja quietas y en tres momentos. Después de mirar la lámina, `python3 pruebas/gestos.py vista juego` lo deja anotado.

El candado revisa que estén las tres, que no griten lo mismo que otra, que tengan sonido, volumen y movimiento, que lo que dicen esté grabado, que el servidor las deje pasar y que alguien las haya mirado. Una reacción general nueva va en `GEN`, en `FEL` o `MOL` (`reacciones.js`) y en `LISTA` (`servidor/reacciones.js`).

## Estructura

| Carpeta o archivo | Contenido |
|---|---|
| `app/` | El código de la app. HTML, CSS y JavaScript, sin framework. Aquí se hacen los cambios |
| `docs/` | La página ya armada, publicada con GitHub Pages. La genera `construir.py`: no se edita a mano |
| `servidor/` | Servidor de salas en Node.js con WebSocket |
| `avisos/` | Funciones que envían la notificación del reto diario. Es lo único que vive en Netlify |
| `iconos/` | Íconos y fotos para instalar |
| `pruebas/` | Pruebas automáticas: juegan de verdad en un navegador, con varios celulares a la vez |
| `noche.py`, `noche-extra.css` | Los colores del modo noche |
| `construir.py` | Arma `docs/` a partir de `app/` y revisa que ningún juego esté incompleto |

Las reglas de los juegos de mesa y de palabras están en `motores.js`, un solo archivo que usan igual el celular y el servidor: `app/motores.js` y `servidor/motores.js` deben ser idénticos. `motores2.js` es lo mismo para los juegos que llegaron después. `construir.py` no arma la página si un archivo de reglas quedó distinto en un lado. Los tableros de Sudoku (`sudokus.js`), los de Nonogramas, Atasco y Conecta colores (`tableros.js`), los colores de los nonogramas (`pixeles.js`) y los temas de la Sopa de letras (`sopas.js`) también se comparten, y las palabras de Escalera y Seis intentos, en `dicc.js`: una lista de 85 KB en lugar de un corrector completo.

## Armar la página

```
python3 construir.py
```

Solo necesita Python 3. El número de versión está al inicio de `construir.py`.

## Agregar un juego

Un juego nuevo no se publica hasta cumplir con todo esto:

1. Las reglas reales del juego, sin inventar ninguna.
2. Si tiene sala, sus invitaciones (un juego de un solo celular lleva `sinsala: 1` y se salta este punto, el 3, el 7 y el 11): su imagen en las tres mesas y su mensaje (`G`, en `app/invita.js`), sus **2 únicas** (`UNI`), y sus 3 objetos y su frase (`OBJ` y `FR`) para las 3 de cada fiesta. Está todo en "Invitaciones para compartir una sala".
3. Si tiene sala, su pantalla de carga en `app/espera.js`: su personaje, su escena, sus frases y su sonido.
4. Su personaje en las imágenes para compartir la app (`EL`, en `app/invita.js`): entra solo en todas y los demás se acomodan. Después se miran las 15 de un día normal y las 48 de fiesta con él adentro. Está en "Imágenes para compartir la app".
5. Animaciones, sonidos y diseño al nivel de los demás, y la revisión de que nada más se rompió.
6. Que se vea bien en todas las fechas: un día normal y con cada festividad.
7. Si tiene sala, la versión mínima del celular en `PIDE` (`servidor/server.js`) y la nueva en `ver` (`app/app.js`): un celular que todavía no se actualizó recibe el aviso de hacerlo, en lugar de entrar a un juego que no conoce.

8. Su "Cómo se juega", corto: solo lo propio de ese juego, con cada texto en dos o tres líneas. Lo que comparten todos (salas, turnos, jugar solo, racha, sin internet) vive una sola vez en la guía, `app/guia.js`; ahí mismo se anota en `DE` cuántos juegan y cómo.
9. Su categoría en el inicio (`CATE`, en `app/inicio.js`), una por lo menos, y los otros nombres con que la gente lo busca (`ALIAS`). "Para jugar solo" y "De a dos" se arman solas con lo que dice `DE`.
10. Que se vea bien de noche: `python3 noche.py`, y mirar su lámina.
11. Si tiene sala, sus **3 reacciones únicas**, con dibujo, movimiento y sonido propios (`SOLO` y `D`, en `app/gestos.js`). Está en "Las tres reacciones de cada juego".

`construir.py` comprueba que existan las piezas de los puntos 2, 3, 4, 7, 8, 9 y 11, y que el juego esté anotado como visto en los puntos 6, 10 y 11. Si falta algo, dice qué y no arma la página.

### Cómo se mira un juego de noche

`python3 pruebas/noche.py <juego>` recorre sus pantallas de día y de noche, mide que nada se mueva y que todo texto e ícono se lea, y deja la lámina en `pruebas/fotos/noche_<juego>.png`. Que se vea lindo lo decide quien mira. `python3 pruebas/hondo.py <prueba>` corre cualquier otra prueba de noche y revisa las medias partidas. `construir.py` no publica un juego que no pasó por ahí.

### Cómo se mira un juego en cada fecha

1. `python3 pruebas/juego_fiestas.py <juego>` lo recorre con cada fiesta: su tarjeta (y cada etapa de su racha, si tiene), el menú, la ayuda, la carga, la sala, la partida y el final. Mide que nada se mueva, que todo texto se lea sobre el color y el dibujo de la fiesta, que la tira no pise el título ni se pierda en el color de la tarjeta, que ningún botón se confunda con el fondo y que no quede el verde de siempre.
2. Se mira su lámina, `pruebas/fotos/fiestas_<juego>.png`: una fila por pantalla y una columna por fiesta. Lo que se ve feo se arregla, aunque la medición lo apruebe.
3. `python3 pruebas/juego_fiestas.py <juego> vista` lo anota en `pruebas/fiestas_vistas.json`. No lo anota si la medición falló o si la app cambió después de la lámina.

El fondo de un menú o de un resultado se pinta con `FON`, nunca con `MINT`: `FON` es el verde de siempre un día normal y el color de la fiesta cuando toca. Una pantalla propia a la que no se llega jugando dos toques se agrega en `EXTRA`, dentro de la prueba.

## Agregar un juego con racha

Un juego con reto diario cumple además con todo esto. La regla es una: **todo lo que tenga que ver con ese juego evoluciona con la racha, y cada etapa se ve más épica que la anterior**.

**La racha**

1. Un reto por día, igual en todos los celulares, que sale de la fecha y funciona sin internet. Sin pistas ni deshacer.
2. Cada día resuelto suma. Si un día no se juega o no sale, vuelve a empezar. Se guarda también la mejor racha.
3. Ocho etapas: al empezar y a los 3, 7, 14, 30, 60, 100 y 365 días. Son las mismas para todos los juegos.

**Lo que se dibuja para cada etapa**

4. Un nombre propio (`NOMB`), un traje de su mascota (`PIEL`) y un mundo de fondo (`MUNDO`), en `app/racha.js`. Las ocho cuentan una historia que va creciendo, distinta a la de los otros juegos.
5. Los textos se leen sobre todos los fondos y ningún adorno los tapa, en pantallas desde 320 px de ancho.

**Dónde se tiene que notar**

6. Su tarjeta en el inicio, con el nombre de la etapa.
7. Su fila en la ventana "¡Te toca!": la mascota, el mundo y los días de la racha.
8. En sus ajustes: la tarjeta del reto del día, la barra con lo que falta para la siguiente etapa y el interruptor "Recordarme este reto", que dice cómo se lo recuerda y vale solo para ese juego.
9. "Tu racha en…": las ocho etapas, con las que faltan en silueta y "Aquí vas" en la actual.
10. La partida del reto.
11. La pantalla final: la mascota, la racha que sube y la celebración a pantalla completa, con sonido, al cambiar de etapa.
12. La imagen para compartir el logro.
13. Su pantalla de "Conectando".
14. Su racha en la guía "Cómo funciona Te Toca" y el acceso directo desde su ayuda. Sale solo al agregarlo a `DIARIO`.

**La notificación**

15. Su nombre y una frase por etapa, en el tono de su mascota (`JUEGO` y `DICE` en `construir.py`). La misma frase acompaña a todos los avisos del día: su hora, "se te olvidó", "¿sigues ahí?", "se va el día" y "antes de dormir".
16. Sus dibujos por etapa: `python3 pruebas/dibujos_aviso.py`.
17. Al tocarla se abre su reto. Si hay una partida a medias, pregunta antes. Si ya se cumplió, no molesta.
18. Su ficha en "¿De qué juegos?", en la campana del inicio, para que quien no lo quiera lo quite. Sale sola al agregarlo a `DIARIO`. Empieza sin elegir y se elige sola cuando esa persona lo juega por primera vez: a nadie se le recuerda un juego que nunca ha abierto.

**Antes de publicar**

19. Su forma de terminar el reto en `pruebas/rachas.py` y una partida terminada en `pruebas/logro_racha.py`.
20. Pasan `rachas`, `rachas-chico`, `reto`, `avisos`, `avisos_antes` y `campana`, y se revisan a ojo las hojas de `evolucion.py`, `logro_racha.py` y `dibujos_aviso.py`.

El juego entra al sistema al agregarlo a `DIARIO`, en `app/letras.js`. Desde ese momento `construir.py` revisa los puntos 4, 8, 11, 13 a 16, 18 y 19, y que los dibujos de la notificación estén al día. Si falta algo, dice qué y no arma la página. Lo demás se revisa con las pruebas y a ojo.

## Agregar una festividad

Todo está en `app/festivos.js`, salvo la tonada. Regla principal: es solo adorno. Nada se mueve, cambia de tamaño ni dice otra cosa.

1. Su fecha en `CAL`, con su regla si no es fija. Si dos se cruzan, manda la que está más arriba.
2. Su diseño en `F`: paisaje, logo con un objeto en lugar de la "o", dos personajes con disfraz, cinta, tira para tarjetas y ventanas, dibujo de fondo de los menús, lo que cae y su confeti. Con `mini: 1` basta la "o", la cinta y el confeti. Todas llevan `sal`, el saludo grande para quien entra desde una computadora. Un año nunca se escribe a mano: sale de la fecha.
3. Su tonada en `JIN`, en `app/fiesta.js`: propia o de dominio público.
4. Su fecha esperada en `pruebas/festivos.py`.
5. Se revisa a ojo en tres tamaños (320, 393 y 768 de ancho): que ningún adorno parezca una tilde en el logo, que el texto de los menús se lea bien sobre su color y que nada tape la cara de los personajes.
6. Pasa `python3 pruebas/festivos.py antes=HEAD`: compara 68 pantallas con las de un día normal, botón por botón, y comprueba que los días normales siguen idénticos.
7. Se miran todos los juegos con ella: `python3 pruebas/juego_fiestas.py todos`, como está en "Agregar un juego". También cuando se cambia el color, la tira o el dibujo de una que ya existe.

8. Sus **3 invitaciones** para compartir una sala (`FES`), que sirvan para todos los juegos. Está en "Invitaciones para compartir una sala".
9. Sus **3 imágenes** para compartir la app (`FAPP`), distintas de las de una sala. Está en "Imágenes para compartir la app".

`construir.py` revisa los puntos 1 a 4 y del 7 al 9. Si falta algo, dice qué y no arma la página.

## Invitaciones para compartir una sala

Al compartir el enlace o el código de una sala sale una imagen con su mensaje:

- **Un día normal**, una al azar entre 5: las 3 mesas, que comparten todos los juegos, y las 2 únicas de ese juego.
- **En una fiesta**, esas 5 descansan. Sale una de las 3 de esa fiesta: la misma escena para todos, en la que cambian la mascota, los objetos, el nombre y las frases.

Lo que cumple cada una:

1. **Invita a jugar.** No es una postal: se ve a alguien que te llama, el juego servido o tu sitio vacío. En las de fiesta, la celebración es el ambiente.
2. **El código no se confunde con nada.** Dice "Código de la sala" junto a las cuatro letras, son lo más grande o lo más distinto, y no hay otras letras sueltas: ni una carta A o K, ni un gorro con letras. Lo tiene que encontrar un niño o alguien distraído.
3. **Se entiende de un vistazo.** Si hay que explicarla, se cambia.
4. **Las únicas son de ese juego y de ningún otro.**
5. **Los detalles.** Un texto va con la misma inclinación que su objeto, nada flota ni se sale, y nada tapa una cara. Se prueba con letras anchas: W, M y Q.
6. **Ningún año a mano.** Sale de la fecha (`f.y`), y lo que dice "hoy" o "mañana" también (`f.falta`).
7. **Con cada juego.** Se mira con todos los que tienen sala, no solo con uno.

Dónde va cada cosa, en `app/convites.js`: `UNI` (2 por juego), `FES` (3 por fiesta), `OBJ` (3 objetos por juego) y `FR` (la frase del pie). Las 3 mesas están en `app/invita.js`. Como los dibujos pesan, `convites.js` no se carga al abrir la app sino al invitar a una sala; se guarda igual para usarlo sin internet. Si no llegara, se comparte con una de las mesas.

Cómo se miran: `python3 pruebas/convites.py navidad unicas` dibuja esas láminas con todos los juegos en `pruebas/fotos/convites_*.png`, y revisa los mensajes de cada día de fiesta, el sorteo y la medianoche. Después de mirarlas, `python3 pruebas/convites.py navidad unicas vista` lo anota en `pruebas/convites_vistos.json`.

`construir.py` no arma la página si a un juego le falta una única, un objeto o su frase, si a una fiesta le falta una de sus 3, si alguna no dice "Código de la sala", no trae mensaje o tiene un año escrito a mano, si dice "hoy" en una fiesta de varios días sin mirar la fecha, o si nadie miró un juego en esa fiesta.

## Imágenes para compartir la app

El botón Compartir del inicio no invita a una sala: invita a conocer la app. También sale una imagen con su mensaje:

- **Un día normal**, una al azar entre **15**, nunca la misma dos veces seguidas.
- **En una fiesta**, esas 15 descansan y sale una de las **3 de esa fiesta**.

Lo que cumple cada una:

1. **Cuenta un chiste o una situación conocida**, y la remata invitando a jugar. En las de fiesta, sale de algo que la gente de verdad hace o dice ese día: la maleta de Año Nuevo, "¿y si voy yo?" de mamá, el panetón sin pasas. Nunca es una postal.
2. **Las dos T son las protagonistas** y se les ve la cara. Los personajes de todos los juegos son parte de la escena, no un adorno al lado.
3. **No repite** la idea de otra imagen, ni la de las invitaciones a una sala de esa fiesta.
4. **Dice ¡Te Toca! y se entiende de un vistazo.** La frase del pie remata el chiste de su imagen, mejor si es un juego de palabras. No hace falta que diga "jugar": lo que no puede es servir igual para cualquier otra cosa, ni soltarse de lo que se ve.
5. **Nada flota ni se corta.** Todo lo que toca el suelo tiene su sombra y llega hasta donde debe; las ruedas van sobre el riel, y un globo no tapa una cara.
6. **Un juego nuevo entra solo.** Los personajes salen de `TODOS`, con `quien()`, `monton()`, `filas()`, `panal()` o `deGente()`: nunca escritos a mano. Se prueba con 1, 3 y 6 juegos más.
7. **Ningún año a mano** (`f.y`) ni un "hoy" fijo (`f.falta`). El número del Año Nuevo está hecho de personajes que se siembran donde cae la tinta de cada cifra: la prueba revisa que se lean 100 años.
8. **El mensaje** (`di`) termina en un espacio y se lee seguido de "charadas, Impostor, La Burra…".
9. **El chiste nunca juega en contra.** Se lee una vez pensando mal: si alguien puede entender que la app aburre o molesta, se cambia.
10. **Cada cosa se reconoce por lo suyo.** Un ceviche lleva pescado, cebolla y ají, no solo ají; un tobogán tiene escalera, torre y rampa.
11. **La escena tiene lógica.** Quien sostiene algo es a quien le pasa: si la cometa se lleva a alguien, es a la que tiene el carrete.

Dónde va cada cosa: las 5 primeras, en `APP` y `DICE` de `app/invita.js`; las otras 10, en `APPX`, y las de fiesta, en `FAPP`, las dos en `app/convites.js`. Ese archivo se trae al tocar Compartir. Si no llega, o tarda más de un segundo y medio, sale una de las 5.

Cómo se miran: `python3 pruebas/invita_app.py navidad normales` dibuja esas láminas en `pruebas/fotos/comparte_*.png`. Sin nombres, hace todas y prueba además el sorteo, la medianoche, un celular lento y la app con más juegos. Después de mirarlas, `python3 pruebas/invita_app.py navidad normales vista` lo anota en `pruebas/comparte_vistos.json`.

`construir.py` no arma la página si faltan imágenes, si una no trae mensaje o no dice ¡Te Toca!, si tiene un año o un "hoy" escrito a mano, si pone un personaje a mano, o si nadie la miró con los juegos que hay.

## Probar

```
cd servidor && npm install && npm test
```

Las pruebas de la app usan Google Chrome, Node.js 20 y `ffmpeg`:

```
pip install playwright pillow opencv-python numpy
npm install --prefix servidor && npm install --prefix avisos && npm install --prefix pruebas
python3 pruebas/todas.py rapidas
```

Sin `rapidas` corren todas. Las fotos que toman quedan en `pruebas/fotos/`.

Los dibujos de las notificaciones están en `iconos/aviso/`. Si cambia `app/racha.js`, se vuelven a hacer con `python3 pruebas/dibujos_aviso.py`.

Para usar el servidor en una computadora:

```
cd servidor
SECRETO=una-clave-larga npm start
```

## Créditos

Te Toca está hecho por RedStein: [YouTube](https://www.youtube.com/@RedStein), [TikTok](https://www.tiktok.com/@redstein_la) y [GitHub](https://github.com/RedSteinYT).

La lista de palabras sale del diccionario español [RLA-ES](https://github.com/sbosio/rla-es) 2.9 (GPLv3+, LGPLv3+ o MPL 1.1+) y se comparte bajo MPL 1.1 o posterior. El banco de Respuesta popular sale del mismo diccionario y lleva la misma licencia. Las más conocidas se eligieron con las frecuencias de [wordfreq](https://github.com/rspeer/wordfreq) (CC BY-SA 4.0) y revisión a mano.

Tipografía [Baloo 2](https://fonts.google.com/specimen/Baloo+2) (licencia OFL). Códigos QR con [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (licencia MIT).

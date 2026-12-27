# Te Toca

Veintidós juegos para reuniones familiares en un solo celular, o en varios a la vez.

**Jugar:** https://redsteinyt.github.io/te-toca/

Versión actual: **1.3.1**

- **De fiesta:** Charadas, Impostor, Bomba, Palabra prohibida, ¿Quién es más probable?, Trivia, Lobo, y Dibuja y adivina.
- **De palabras:** Escalera y Seis intentos.
- **De cartas:** Poker, La Burra, 8 locos y Blackjack.
- **De mesa:** Misterio en la mansión, Ludo, Dados mentirosos, Bingo, Cuatro en línea, Batalla naval, Damas y Ajedrez.

Los juegos de mesa y de cartas también se pueden jugar contra la app.

## Retos diarios

Escalera y Seis intentos tienen un reto por día, igual en todos los celulares. Cada día seguido suma a la racha, y con ella evoluciona todo lo del juego: la mascota, el fondo, su tarjeta en el inicio, la partida, el final y la imagen para compartir. Son ocho etapas: al empezar y a los 3, 7, 14, 30, 60, 100 y 365 días.

Si falta un reto, Te Toca lo recuerda al abrirse. Quien quiera puede activar además una notificación a las 7 p. m., que sale solo si falta. El servidor de `avisos/` guarda únicamente la dirección del celular y si ya cumplió ese día: el nombre del juego, la racha y el dibujo los pone el propio celular.

## Sin internet

La página se guarda completa en el celular la primera vez que se abre. Desde entonces, todo lo que se juega con un solo celular funciona sin conexión.

## Instalar

El botón **Instalar** del inicio deja Te Toca entre las apps del celular, en Android (Chrome) y en iPhone (Safari). Es la misma página: se abre desde su ícono, a pantalla completa, y se actualiza sola. En Android, el gesto de volver funciona como en cualquier app.

## En una computadora

Te Toca está pensado para el celular y se maneja con el dedo. En una computadora o una tele, la página muestra un QR para seguir en el celular; si el link era de una sala, el QR lleva a esa misma sala. En tabletas funciona normal.

## Salas con varios celulares

Dieciocho de los veintidós juegos se pueden jugar en una sala: cada persona usa su celular y entra con un QR o un código de 4 letras.

- **La partida no depende del celular de nadie.** Si quien creó la sala cierra la app, el juego sigue y otra persona pasa a administrar.
- **El servidor decide.** Reparte, saca los dibujos y valida al ganador. Cada celular recibe solo sus propios cartones.
- **Sobrevive a reinicios.** No usa base de datos. Cada celular guarda una copia de la partida cifrada con AES-256-GCM, que solo el servidor puede abrir. Si se reinicia o se duerme, esa copia revive la sala.
- **Límites.** Tamaño y cantidad de mensajes, jugadores por sala y validación de cada acción.

## Estructura

| Carpeta o archivo | Contenido |
|---|---|
| `app/` | El código de la app. HTML, CSS y JavaScript, sin framework. Aquí se hacen los cambios |
| `docs/` | La página ya armada, publicada con GitHub Pages. La genera `construir.py`: no se edita a mano |
| `servidor/` | Servidor de salas en Node.js con WebSocket |
| `avisos/` | Funciones que envían la notificación del reto diario. Es lo único que vive en Netlify |
| `iconos/` | Íconos y fotos para instalar |
| `pruebas/` | Pruebas automáticas: juegan de verdad en un navegador, con varios celulares a la vez |
| `construir.py` | Arma `docs/` a partir de `app/` y revisa que ningún juego esté incompleto |

Las reglas de los juegos de mesa y de palabras están en `motores.js`, un solo archivo que usan igual el celular y el servidor: `app/motores.js` y `servidor/motores.js` deben ser idénticos. Las palabras están en `dicc.js`, también compartido: una lista de 85 KB en lugar de un corrector completo.

## Armar la página

```
python3 construir.py
```

Solo necesita Python 3. El número de versión está al inicio de `construir.py`.

## Agregar un juego

Un juego nuevo no se publica hasta cumplir con todo esto:

1. Las reglas reales del juego, sin inventar ninguna.
2. Si tiene sala, su invitación en `app/invita.js`: su imagen en las tres mesas y su mensaje.
3. Si tiene sala, su pantalla de carga en `app/espera.js`: su personaje, su escena, sus frases y su sonido.
4. Su personaje en las imágenes para compartir la app: la combi y "Se fue la luz".
5. Animaciones, sonidos y diseño al nivel de los demás, y la revisión de que nada más se rompió.

`construir.py` comprueba que existan las piezas de los puntos 2, 3 y 4. Si falta una, dice cuál y no arma la página.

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

La lista de palabras sale del diccionario español [RLA-ES](https://github.com/sbosio/rla-es) 2.9 (GPLv3+, LGPLv3+ o MPL 1.1+) y se comparte bajo MPL 1.1 o posterior. Las más conocidas se eligieron con las frecuencias de [wordfreq](https://github.com/rspeer/wordfreq) (CC BY-SA 4.0) y revisión a mano.

Tipografía [Baloo 2](https://fonts.google.com/specimen/Baloo+2) (licencia OFL). Códigos QR con [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (licencia MIT).

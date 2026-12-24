# Te Toca

Nueve juegos para reuniones familiares en un solo celular, o en varios a la vez.

**Jugar:** https://redsteinyt.github.io/te-toca/

Charadas, Impostor, Poker, Bomba, Palabra prohibida, ¿Quién es más probable?, Trivia, Lobo, Bingo y La Burra.

## Sin internet

La página se guarda completa en el celular la primera vez que se abre. Desde entonces, todo lo que se juega con un solo celular funciona sin conexión. Se puede instalar desde el menú del navegador.

## Salas con varios celulares

Bingo, ¿Quién es más probable?, Impostor, Trivia, Poker y La Burra se pueden jugar en una sala: cada persona usa su celular y entra con un QR o un código de 4 letras.

- **La partida no depende del celular de nadie.** Si quien creó la sala cierra la app, el juego sigue y otra persona pasa a administrar.
- **El servidor decide.** Reparte, saca los dibujos y valida al ganador. Cada celular recibe solo sus propios cartones.
- **Sobrevive a reinicios.** No usa base de datos. Cada celular guarda una copia de la partida cifrada con AES-256-GCM, que solo el servidor puede abrir. Si se reinicia o se duerme, esa copia revive la sala.
- **Límites.** Tamaño y cantidad de mensajes, jugadores por sala y validación de cada acción.

## Estructura

| Carpeta | Contenido |
|---|---|
| `docs/` | Página web, publicada con GitHub Pages. HTML, CSS y JavaScript, sin framework |
| `servidor/` | Servidor de salas en Node.js con WebSocket |

## Probar el servidor

```
cd servidor
npm install
npm test
SECRETO=una-clave-larga npm start
```

## Créditos

Tipografía [Baloo 2](https://fonts.google.com/specimen/Baloo+2) (licencia OFL). Códigos QR con [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (licencia MIT).

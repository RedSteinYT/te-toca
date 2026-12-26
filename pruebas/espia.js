// Solo para las pruebas: deja en un archivo la palabra secreta de la sala, que ningún celular conoce hasta el final
const MO = require("../servidor/motores.js"), c = MO.seis.crear; MO.seis.crear = function (...a) { const g = c.apply(this, a); require("fs").writeFileSync("/tmp/palabra.txt", g.w || ""); return g; };

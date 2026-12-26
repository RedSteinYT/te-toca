/* Motor de Bingo: del código salen los dibujos y de cada número sale un cartón, igual en todos los celulares.
   HOJAS_B: [[9 palabras], ...], una lista por hoja de ilustraciones; "g" es su categoría. */
const BINGO = {
  rnd(s) { s >>>= 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  mezcla(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  huella(H) { let h = 7; for (const c of JSON.stringify(H.map(x => x.w))) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h >>> 0; },
  // Código: 1.er dígito = tamaño (3 o 4), 3 al azar y 1 de control, que detecta errores al escribir y versiones distintas
  control(b, H) { return (+b[0] * 7 + +b[1] * 3 + +b[2] * 9 + +b[3] * 1 + BINGO.huella(H) % 10) % 10; },
  codigo(n, H, azar) { const b = n + String(Math.floor(azar() * 1000)).padStart(3, "0"); return b + BINGO.control(b, H); },
  vale(c, H) { return /^[34]\d{4}$/.test(c) && BINGO.control(c, H) === +c[4]; },
  lado: c => +c[0],
  // Mazo: 4 o 6 hojas completas, repartidas entre categorías, para cargar pocas imágenes
  mazo(c, H) {
    const r = BINGO.rnd(+c * 7919), q = BINGO.lado(c) === 3 ? 4 : 6, o = BINGO.mezcla(H, r), g = new Set(), s = [];
    for (const h of o) if (s.length < q && !g.has(h.g)) { g.add(h.g); s.push(h); }
    return s.flatMap(h => h.w);
  },
  carton(c, num, H) { const n = BINGO.lado(c); return BINGO.mezcla(BINGO.mazo(c, H), BINGO.rnd(+c * 104729 + num * 31337)).slice(0, n * n); },
  lineas(n) { const L = [], a = [...Array(n).keys()]; for (const i of a) { L.push(a.map(j => i * n + j)); L.push(a.map(j => j * n + i)); } L.push(a.map(i => i * n + i), a.map(i => i * n + n - 1 - i)); return L; },
  // m: posiciones marcadas. Devuelve las casillas del premio o null
  gana(m, n, premio) {
    const s = new Set(m), ok = l => l.every(i => s.has(i));
    if (premio === "linea") return BINGO.lineas(n).find(ok) || null;
    const l = premio === "esquinas" ? [0, n - 1, n * n - n, n * n - 1] : [...Array(n * n).keys()]; return ok(l) ? l : null;
  }
};
if (typeof module !== "undefined") module.exports = BINGO;

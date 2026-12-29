"use strict";
// La imagen que se comparte al terminar el reto del día: se dibuja aquí mismo, así que no necesita internet.
// No cuenta la solución: en Seis intentos solo salen los colores; en Escalera, la salida y la meta; en Sudoku, qué casillas llenó.
window.TTLOGRO = (() => {
  const W = 1080, H = 1350, INK = "#1F2A6B", RED = "#D93A30", SUN = "#FFC531", BLUE = "#2F5BEA", GREEN = "#12805C", NARA = "#FF9A3D", OSC = "#141A40", FU = '"Baloo TT","Baloo 2",sans-serif';
  let x; // el lienzo que se está pintando
  const rr = (a, b, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const caja = (a, b, w, h, r, c, t, g) => { rr(a, b, w, h, r); if (c) { x.fillStyle = c; x.fill(); } if (t) { x.strokeStyle = t; x.lineWidth = g; x.lineJoin = "round"; x.stroke(); } };
  const bola = (a, b, r, c) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = c; x.fill(); }, ovalo = (a, b, rx, ry, c) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fillStyle = c; x.fill(); };
  const raya = (d, c, g) => { x.strokeStyle = c; x.lineWidth = g; x.lineCap = x.lineJoin = "round"; x.stroke(new Path2D(d)); };
  // Un dibujo con su propia medida, puesto en un lugar y girado sobre su centro
  const pon = (a, b, w, vw, vh, giro, f, ox = 0, oy = 0) => { const k = w / vw, h = vh * k; x.save(); x.translate(a + w / 2, b + h / 2); x.rotate(giro * Math.PI / 180); x.translate(-w / 2, -h / 2); x.scale(k, k); x.translate(-ox, -oy); f(); x.restore(); };
  const letra = (z, p = 800) => { x.font = `${p} ${z}px ${FU}`; }, ancho = (t, z, p) => { letra(z, p); return x.measureText(t).width; };
  // El texto se centra por la altura de las mayúsculas, que es como se ve centrado
  const tx = (t, cx, cy, z, c, o = {}) => { letra(z, o.p); x.textAlign = o.a || "center"; x.textBaseline = "alphabetic"; const y = cy + x.measureText("H").actualBoundingBoxAscent / 2; if (o.g) { x.strokeStyle = INK; x.lineWidth = o.g; x.lineJoin = "round"; x.strokeText(t, cx, y); } x.fillStyle = c; x.fillText(t, cx, y); };
  const cartel = (t, cx, cy, z, giro, c, f, g, px, alto, r) => { const w = ancho(t, z) + px * 2; x.save(); x.translate(cx, cy); x.rotate(giro * Math.PI / 180); caja(-w / 2, -alto / 2, w, alto, r, f, INK, g); tx(t, 0, 0, z, c); x.restore(); };

  // ---- las dos T
  const cuerpo = c => { caja(40, 40, 40, 94, 16, c); caja(8, 26, 104, 60, 22, c); }, ojos = (a, b) => [41, 79].forEach(q => { bola(q, 51, 14, "#fff"); bola(q + a, 51 + b, 5.3, OSC); });
  const pasmada = (c, l) => { cuerpo(c); raya("M28 17q12-9 25-3M67 14q13-6 25 3", c, 6); ojos(6 * l, -2); ovalo(60, 83, 11, 14, c === INK ? "#0A1033" : "#6E120C"); x.fillStyle = "#FF7A6B"; x.fill(new Path2D("M52 89q8-9 16 0q-8 9-16 0")); };
  const llorona = (c, l) => { cuerpo(c); raya("M26 17q12 1 24-9M70 8q12 10 24 9", c, 6); ojos(2 * l, 6); raya("M48 82q12-13 24 0", "#fff", 6); const q = l > 0 ? 28 : 92, p = new Path2D(`M${q} 64q-9 13 0 17 9-4 0-17z`); x.fillStyle = "#8FD6FF"; x.fill(p); x.strokeStyle = "#fff"; x.lineWidth = 2.5; x.stroke(p); };
  const T = (a, b, w, giro, f) => pon(a, b, w, 152, 140, giro, f, -16, 0), mini = (c, a, b, w, giro) => pon(a, b, w, 120, 120, giro, () => { caja(40, 10, 40, 104, 14, c); caja(6, 6, 108, 46, 16, c); });
  const FIESTA = [[40, 60], [120, 170], [186, 40], [56, 196], [930, 50], [1004, 150], [876, 176], [964, 236], [28, 640], [22, 860], [34, 1080], [1012, 660], [1020, 900], [1008, 1110], [150, 246], [902, 34]];
  const gota = (a, b, w, giro) => pon(a, b, w, 20, 30, giro, () => { const p = new Path2D("M10 2Q0 16 3 21a8 8 0 0 0 14 0Q20 16 10 2z"); x.fillStyle = "#fff"; x.fill(p); x.strokeStyle = INK; x.lineWidth = 2.5; x.stroke(p); });

  // ---- fichas, tablero y escalera
  const pal = (w, cy, t, g, f, c) => { const L = [...w], tot = L.length * t + (L.length - 1) * g; L.forEach((l, i) => { const a = W / 2 - tot / 2 + i * (t + g); caja(a, cy - t * .52, t, t * 1.04, t * .24, f); tx(l, a + t / 2, cy, t * .66, c); }); };
  const tablero = (o, y, h) => { caja(100, y + 16, 880, h, 60, "#A28BE6"); caja(100, y, 880, h, 60, "#fff"); const g = 12, gx = 17, t = (h - 88 - 5 * g) / 6, x0 = W / 2 - (5 * t + 4 * gx) / 2; for (let f = 0; f < 6; f++) for (let k = 0; k < 5; k++) { const r = o.f[f] ? o.f[f][k] : -1, a = x0 + k * (t + gx), b = y + 54 + f * (t + g); if (r === 1) bola(a + t / 2, b + t / 2, t / 2, NARA); else caja(a, b, t, t, t * .24, r === 2 ? BLUE : r === 0 ? "#DAD5EF" : "#F4F2FB"); } };
  const madera = (a, b, w, h, r, pie) => { rr(a, b, w, h, r); x.save(); x.clip(); x.fillStyle = "#E5A552"; x.fillRect(a, b, w, h); x.fillStyle = "#B1732A"; pie ? x.fillRect(a + w * .55, b, w, h) : x.fillRect(a, b + h * .6, w, h); x.restore(); };
  const escalera = (o, y, h) => { // hasta 6 pasos se ve entera; más larga se dobla, para que nada quede diminuto
    const n = o.ok ? o.n : 5, ent = n - 1, F = n > 6 ? ["b", "q", "+", "q", "a"] : ["b", ...Array(ent).fill("q"), "a"], p = (h - 14) / F.length, t = Math.min(100, p - 18), g = o.a.length > 4 ? 13 : 18; for (const q of [100, 952]) madera(q, y - 44, 28, h + 70, 13, 1);
    F.forEach((f, i) => { const cy = y + 14 + i * p + t * .52; madera(108, cy - 6, 864, 18, 9); if (f === "+") { const s = `y ${ent - 2} palabras más`, w = ancho(s, 52) + 68; caja(W / 2 - w / 2, cy - t * .52, w, t * 1.04, 30, INK); tx(s, W / 2, cy, 52, "#fff"); } else f === "b" ? pal(o.b, cy, t, g, o.ok ? "#3DD39B" : "#fff", o.ok ? "#0F1744" : INK) : f === "a" ? pal(o.a, cy, t, g, "#fff", INK) : pal("?".repeat(o.a.length), cy, t, g, "#fff", "#B9D9EC"); });
  };

  // Sudoku: q dice de cada casilla si venía con el tablero (0), si la llenó (1) o si faltó (2)
  const nueve = (o, y, h) => { const t = 58, L = t * 9 + 36, a = (W - L) / 2, b = y + (h - L) / 2; caja(a - 26, b - 10, L + 52, L + 52, 52, "#7F9FDD"); caja(a - 26, b - 26, L + 52, L + 52, 52, "#fff", INK, 9); o.q.forEach((q, i) => { const c = i % 9, f = i / 9 | 0; caja(a + c * (t + 1.5) + (c / 3 | 0) * 12, b + f * (t + 1.5) + (f / 3 | 0) * 12, t, t, 13, q === 1 ? BLUE : q ? "#fff" : "#CBD5EF", q === 2 ? "#DCE2F4" : null, 4); }); };
  // Colores de fondo y nombre de cada juego
  const JU = { escalera: ["#90D0F5", "#74C3F0", "Escalera"], seis: ["#CDBCFF", "#BBA5FF", "Seis intentos"], sudoku: ["#BCD3FF", "#A3C1FA", "Sudoku"] };

  // o: { j, ok, frase, fecha, top, lejos }, { num, sub } en los juegos nuevos, y { f } en Seis intentos o { a, b, n, pis } en Escalera
  const pinta = o => {
    const esc = o.j === "escalera", mal = !o.ok, n = mal ? "X" : o.num || String(esc ? o.n : o.f.length), lar = n.length > 1, cx = W / 2, cy = H * .29, y = 618, h = 608; x.fillStyle = JU[o.j][0]; x.fillRect(0, 0, W, H); if (o.piel) x.drawImage(o.piel.mundo, 0, 0, W, H); x.globalAlpha = o.piel ? .16 : 1; x.fillStyle = o.piel ? "#fff" : JU[o.j][1];
    for (let i = 0; i < 24; i++) { const a = (i * 15 - 90) * Math.PI / 180, b = a + 7.5 * Math.PI / 180; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 1700, cy + Math.sin(a) * 1700); x.lineTo(cx + Math.cos(b) * 1700, cy + Math.sin(b) * 1700); x.fill(); } x.globalAlpha = 1;
    if (o.top) FIESTA.forEach(([a, b], i) => mini([RED, BLUE, GREEN, NARA, "#fff", SUN][(i * 5 + (esc ? 2 : 0)) % 6], a, b, 36 + i * 7 % 15, i * 67 % 360));
    const bw = lar ? 570 : 544, P = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 330 : i % 4 ? 455 : 410; return [500 + Math.cos(a) * r * 1.02, 500 + Math.sin(a) * r]; }), estrella = () => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
    pon(cx - bw / 2, lar ? 74 : 98, bw, 1000, 1000, 0, () => { x.save(); x.translate(14, 20); estrella(); x.fillStyle = INK; x.fill(); x.restore(); estrella(); x.fillStyle = mal ? "#fff" : SUN; x.fill(); x.strokeStyle = INK; x.lineWidth = 22; x.lineJoin = "round"; x.stroke(); });
    const Y = esc ? 292 : 262, X = lar ? 22 : 0, cara = mal ? llorona : pasmada; T(-40 - X, Y, 440, -8, () => cara(INK, 1)); if (o.piel) x.drawImage(o.piel.mas, 596 + X, Y - 132, 566, 566); else T(680 + X, Y, 440, 8, () => cara(RED, -1)); if (o.lejos) for (const l of [0, 1]) [[92, 206, 44, -28], [40, 262, 34, -52], [166, 226, 32, -8]].forEach(([a, b, w, g]) => gota(l ? W - a - w : a, b, w, l ? -g : g));
    const z = Math.min(410, 410 * (o.num ? o.piel ? 280 : 306 : 356) / ancho(n, 410)), hu = n.length > 2 ? o.num ? 6 : 9 : 0, an = [...n].map(q => ancho(q, z)), cn = mal ? "#8A93B8" : RED; if (!hu) tx(n, cx, 374, z, cn, { g: 24 }); else { let a = cx - an.reduce((q, w) => q + w + hu, -hu) / 2; const X0 = an.map(w => { const q = a; a += w + hu; return q; }); for (const g of [24, 0]) [...n].forEach((q, i) => tx(q, X0[i], 374, z, cn, { a: "left", g })); } // con tres cifras van un poco separadas
    cartel(o.sub || (mal ? esc ? "no llegué" : "no salió" : esc ? `${o.n === 1 ? "paso" : "pasos"}${o.pis ? `, ${o.pis} ${o.pis === 1 ? "pista" : "pistas"}` : ""}` : "de 6"), cx, 566, 56, -4, INK, "#fff", 10, 26, 88, 24);
    cartel(o.frase, cx, 116, Math.min(92, 92 * 760 / ancho(o.frase, 92)), -2, "#fff", mal ? INK : RED, 11, 40, 134, 30);
    if (esc) { escalera(o, y, h); [[197, 114, INK], [883, 966, o.piel ? o.piel.c : RED]].forEach(([a, b, c]) => { raya(`M${a} ${y - 2}Q${(a + b) / 2} ${y + 40} ${b} ${y + 26}`, c, 36); bola(b, y + 26, 27, c); }); } else if (o.q) nueve(o, y, h); else { tablero(o, y, h); [[140, INK], [300, INK], [718, o.piel ? o.piel.c : RED], [878, o.piel ? o.piel.c : RED]].forEach(([a, c]) => caja(a, y - 36, 62, 74, 31, c)); }
    if (o.r > 1) { const t = `${o.r} días`, w = ancho(t, 58) + 142; x.save(); x.translate(Math.max(176, w / 2 + 22), 252); x.rotate(-9 * Math.PI / 180); caja(-w / 2, -50, w, 100, 30, "#fff", INK, 10); pon(-w / 2 + 18, -44, 78, 24, 24, 0, () => { x.fillStyle = "#FF6A2B"; x.fill(new Path2D("M12 21.5c-4.400 0-7-2.800-7-6.500 0-3 1.800-4.600 3-6.600.7 1.500 1.400 2 2.200 2.300C9.800 7.300 11 4.400 13.800 2.500c0 3 1.300 4.300 2.700 6 1.500 1.800 2.500 3.600 2.500 6.500 0 3.700-2.600 6.500-7 6.500z")); x.fillStyle = SUN; x.fill(new Path2D("M12 19.5c-2.300 0-3.600-1.400-3.600-3.300 0-1.900 1.600-3 2.700-5 1.600 1.600 4.500 2.900 4.500 5.200 0 1.900-1.300 3.100-3.600 3.100z")); }); tx(t, 34, 2, 58, INK); x.restore(); }
    const s = `${JU[o.j][2]}, ${o.fecha}`, a = ancho("Te Toca", 52), b = ancho(s, 34, 600), i = cx - (a + 20 + b) / 2; if (o.piel) caja(i - 34, 1248, a + b + 88, 80, 30, "#fff"); tx("Te Toca", i, 1288, 52, INK, { a: "left" }); tx(s, i + a + 20, 1292, 34, INK, { a: "left", p: 600 });
  };
  const lienzo = async o => { const c = document.createElement("canvas"); c.width = W; c.height = H; try { await Promise.all([800, 600].map(p => document.fonts.load(`${p} 60px "Baloo TT"`))); } catch {} x = c.getContext("2d"); pinta(o); return c; };
  return { lienzo, foto: async o => { const c = await lienzo(o); return new Promise((si, no) => c.toBlob(b => b ? si(new File([b], "te-toca.png", { type: "image/png" })) : no(new Error("sin imagen")), "image/png")); } };
})();

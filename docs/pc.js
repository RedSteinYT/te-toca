"use strict";
// Te Toca es para celulares. En una computadora, una tele o una consola se muestra esta página, con un QR para seguir en el celular.
// Las tabletas sí pasan: se tocan con el dedo y todo cabe bien.
window.TTPC = {
  prueba: new URLSearchParams(location.search).has("pc"),
  apto: () => { // ¿este aparato se maneja con el dedo?
    const n = navigator, u = n.userAgent, dedos = n.maxTouchPoints || 0;
    if (/SMART-?TV|GoogleTV|Android ?TV|BRAVIA|\bAFT[A-Z]|CrKey|HbbTV|NetCast|Web0S|Tizen.+TV|\bTV\b.+Tizen|Roku|PlayStation|Xbox|Nintendo/i.test(u) || !dedos) return false;
    return /Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(u) || /Mac/.test(n.platform) || matchMedia("(pointer:coarse)").matches;
  },
  abre: K => {
    const { T, I, INK, RED, REDES, SND, AN, CONVITE, esc, sala, listo } = K, PAG = "https://redsteinyt.github.io/te-toca/", U = (window.TT_PAGINA || PAG) + (sala ? `?sala=${sala}` : ""), q = qrcode(0, "M"), H = K.FE && K.FE.saluda(); q.addData(U); q.make();
    const e = document.createElement("div"); e.id = "pc"; document.title = "Te Toca, en tu celular"; document.querySelector("meta[name=theme-color]").content = K.FE ? K.FE.fon : "#8FE3C4";
    // En una fiesta, lo primero que se ve es el saludo: letras de la fiesta en tres capas (sombra, borde y color), y las mascotas disfrazadas se asoman detrás del celular
    const duo = `<div class="pcl">${K.FE && K.FE.duo() || T(INK, "side") + T(RED, "wink")}</div>`, fig = (m, c, v = "-15 -18 30 36") => `<svg class="${c}" viewBox="${v}">${m}</svg>`;
    const capa = c => { let i = -1; return `<span class="${c}">${H.t.split("|").map((L, k) => `<span>${[...L].map(x => x === " " ? x : `<i style="--i:${++i};--c:${H.let[i % H.let.length]};--g:${[-3, 2, -1, 3, -2][i % 5]}deg;--y:${[0, -.03, .02, -.02, .03][i % 5]}em">${x}</i>`).join("")}${c === "pcfl" && !k ? fig(H.o, "pcfo", "-36 -42 72 78") : ""}</span>`).join("")}</span>`; };
    const saludo = H ? `<div class="pcfe"><p class="pcf" role="img" aria-label="${H.t.replace("|", " ")}" style="--n:${Math.max(...H.t.split("|").map(x => x.length))};--bor:${H.bor};--som:${H.som}">${capa("pcfs")}${capa("pcfb")}${capa("pcfl")}${fig(H.conf[0], "pcfa")}${fig(H.conf[1], "pcfd")}</p><b class="pcfc">Te lo desea RedStein</b></div>` : "";
    if (H) e.className = "pcx";
    e.innerHTML = `${H ? K.FE.lluvia() + `<div class="pcgu"></div>` : ""}<main class="pcm"><section class="pct">${H ? saludo : duo}<h1>Lo sentimos, Te&nbsp;Toca está pensado para tu celular</h1>
      <p>${sala ? `Te invitaron a la sala <b>${esc(sala)}</b>. Apunta la cámara de tu celular al código y entras directo.` : "Aquí se juega con el celular en la mesa, en la mano y hasta en la frente. Apunta la cámara al código y sigue por ahí: es gratis y no se instala nada."}</p>
      <div class="pcb"><button class="btn" data-p="copia">${I("M9 9V5a1.500 1.500 0 0 1 1.500-1.500h8A1.500 1.500 0 0 1 20 5v8a1.500 1.500 0 0 1-1.500 1.500H15M5.500 9.500h8A1.500 1.500 0 0 1 15 11v8a1.500 1.500 0 0 1-1.500 1.500h-8A1.500 1.500 0 0 1 4 19v-8a1.500 1.500 0 0 1 1.500-1.500z", 26)}<span>Copiar el link</span></button><button class="pce" data-p="pasa">¿Ya estás en un celular? Entra aquí</button></div></section>
      <section class="pcq"><div class="pcc">${H ? duo : ""}<i></i><div class="pcv">${q.createSvgTag({ cellSize: 8, margin: 0, scalable: true })}<b>${sala ? `Sala ${esc(sala)}` : "¡Te Toca!"}</b></div></div></section>
      <footer class="pcr"><p>Hecho por <b>RedStein</b></p><nav aria-label="RedStein en internet">${REDES.map(([n, u, d]) => `<a href="${u}" target="_blank" rel="noopener">${I(d, 22)}${n}</a>`).join("")}</nav></footer></main>
      <div class="pcg" aria-label="Los juegos">${CONVITE.elenco.map((k, i) => `<button data-p="${k}" style="--i:${i}" aria-label="${esc(K.nombre(k))}"><em>${esc(K.nombre(k))}</em>${CONVITE.cara(k)}</button>`).join("")}</div>`;
    document.body.append(e); document.body.classList.add("enpc");
    const rayos = () => { const r = e.querySelector(".pcq").getBoundingClientRect(); e.style.setProperty("--rx", `${r.left + r.width / 2}px`); e.style.setProperty("--ry", `${r.top + r.height / 2}px`); }; rayos(); addEventListener("resize", rayos);
    // Los ojos siguen al puntero
    const O = []; for (const s of e.querySelectorAll(".pcl svg,.pcg svg")) { const L = [...s.querySelectorAll('circle[fill="#141A40"]')].filter(c => +c.getAttribute("r") < 7); if (L.length) O.push({ s, L: L.map(c => { const w = c.previousElementSibling, B = [+c.getAttribute("cx"), +c.getAttribute("cy")], b = w && w.tagName === "circle" && Math.abs(w.getAttribute("cx") - B[0]) < 7 ? w : null; return { c, x: b ? +b.getAttribute("cx") : B[0], y: b ? +b.getAttribute("cy") : B[1], r: b ? Math.max(2, b.getAttribute("r") - c.getAttribute("r") - .8) : 2 }; }) }); }
    let P = null, pide = 0; const mira = () => { pide = 0; for (const { s, L } of O) { const r = s.getBoundingClientRect(), dx = P[0] - r.left - r.width / 2, dy = P[1] - r.top - r.height * .4, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90); for (const p of L) { p.c.setAttribute("cx", (p.x + dx / d * p.r * k).toFixed(2)); p.c.setAttribute("cy", (p.y + dy / d * p.r * k).toFixed(2)); } } };
    addEventListener("pointermove", v => { P = [v.clientX, v.clientY]; if (!pide) pide = requestAnimationFrame(mira); }, { passive: true });
    const brinca = b => { if (AN.si() && b) b.querySelector("svg").animate([{ transform: "none" }, { transform: "translateY(-26%) rotate(-5deg)", offset: .4 }, { transform: "scale(1.06,.93)", offset: .82 }, { transform: "none" }], { duration: 520, easing: "ease-out" }); };
    const G = [...e.querySelectorAll(".pcg button")]; let antes = -1; const hoy = new Date().getDate(), vida = setInterval(() => { if (new Date().getDate() !== hoy && navigator.onLine) return location.reload(); /* pasó la medianoche: quizá empieza o termina una fiesta */ let i; do i = Math.random() * G.length | 0; while (i === antes); brinca(G[antes = i]); }, 1100);
    e.addEventListener("click", async v => { const b = v.target.closest("[data-p]"); if (!b) return; const k = b.dataset.p, t = b.querySelector("span");
      if (k === "copia") { try { await navigator.clipboard.writeText(U); SND.ok(); t.textContent = "Link copiado"; } catch { SND.nop(); t.textContent = U.replace(/^https:\/\//, ""); } clearTimeout(b.t); b.t = setTimeout(() => t.textContent = "Copiar el link", 4000); return; }
      if (k === "pasa") { clearInterval(vida); e.remove(); document.body.classList.remove("enpc"); document.title = "Te Toca"; return listo(); }
      brinca(b); (SND[{ burra: "burra", bomba: "mecha", lobo: "misterio", dados: "dado", ludo: "dado", bingo: "bolillero", naval: "agua", poker: "fichas", bj: "baraja", locos: "baraja", damas: "pieza", ajedrez: "pieza", cuatro: "cae", reversi: "brinco", pesca: "agua", casino: "arrebata", backgammon: "dado", trivia: "ok", escalera: "letra", seis: "letra", sudoku: "clac", sopa: "agua", cajas: "lapiz", agua: "pop", minas: "boom", fusion: "acierta", simon: "canta", hanoi: "clac", desliza: "pieza", nono: "lapiz", atasco: "desliza", conecta: "acierta", tubos: "clac", muros: "clac", subasta: "sello", verdades: "uuu", tutti: "tachan", popular: "corcho", tele: "risa" }[k]] || SND.boing)(); });
  }
};

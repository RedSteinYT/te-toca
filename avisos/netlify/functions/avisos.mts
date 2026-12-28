// Lo que la app le pide a los avisos. La app vive en otra dirección (GitHub Pages), por eso las cabeceras de permiso
import type { Config } from "@netlify/functions";
import { PAGINA, claves, direccion, horas, lista, llave, lleno, reloj, saluda, zona, type Celular } from "../../lib/comun.mts";

const CAB = { "access-control-allow-origin": PAGINA, "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET, POST", "access-control-max-age": "86400", vary: "origin", "cache-control": "no-store" };
const di = (o: object, status = 200) => Response.json(o, { status, headers: CAB });

export default async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CAB });
  const que = new URL(req.url).pathname.slice(1);
  if (que === "clave") return req.method === "GET" ? di({ k: (await claves()).publicKey }) : di({ e: "metodo" }, 405);
  if (req.method !== "POST") return di({ e: "metodo" }, 405);
  if (req.headers.get("origin") !== PAGINA) return di({ e: "origen" }, 403);
  const t = await req.text(); if (t.length > 3000) return di({ e: "largo" }, 413);
  let q: any; try { q = JSON.parse(t); } catch { return di({ e: "formato" }, 400); }
  const s = direccion(q?.s), z = zona(q?.z); const a = q.a === undefined ? undefined : horas(q.a); if (!s || !z || a === null) return di({ e: "datos" }, 400);
  const l = lista(), k = llave(z, s.endpoint), hoy = reloj(z).dia;
  // el celular cambió de zona o de dirección: la anotación anterior se va
  const va = q.antes && direccion(q.antes.s), vz = q.antes && zona(q.antes.z), vk = va && vz ? llave(vz, va.endpoint) : null;
  if (vk && vk !== k) await l.delete(vk);
  if (que === "borra") { await l.delete(k); return di({ ok: 1 }); }
  const c = await l.get(k, { type: "json" }) as Celular | null;
  // La app cree que ya estaba anotada, pero aquí no está: se borró porque su buzón dejó de existir. Que pida uno nuevo
  if (!c && q.ya === true && !vk) return di({ otra: 1 });
  if (!c && await lleno()) return di({ e: "lleno" }, 503);
  const n: Celular = { ...c, s, v: hoy }; if (a) n.a = a; if (q.hecho === true) n.h = hoy; else if (q.hecho === false && n.h === hoy) delete n.h;
  await l.setJSON(k, n);
  if (q.hola !== true) return di({ ok: 1 });
  try { if (await saluda(s)) return di({ ok: 1, hola: 1 }); } catch (e: any) { console.error("No salió el primer aviso", e?.statusCode || e?.message); return di({ ok: 1, hola: 0 }); }
  await l.delete(k); return di({ e: "buzon" }, 410);
};

export const config: Config = { path: ["/clave", "/anota", "/borra"], rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 40 } };

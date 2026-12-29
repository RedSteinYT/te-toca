// Lo que comparten las dos funciones: la lista de celulares, las claves y el envío.
// De cada celular se guarda su dirección de avisos, su zona horaria, a qué horas quiere el aviso y qué día hizo los retos. Ningún nombre ni nada más.
import { createHash } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { generateVAPIDKeys, sendNotification } from "web-push";

export type Direccion = { endpoint: string; keys: { p256dh: string; auth: string } };
// s: dirección · v: último día que abrió la app · h: último día con los retos hechos, o en que dijo "hoy no" · e: día y hora del último aviso · a: sus horas
export type Celular = { s: Direccion; v: string; h?: string; e?: string; a?: number[] };

export const PAGINA = "https://redsteinyt.github.io";
export const HORA = 19, DESDE = 6; // si no eligió ninguna, a las 7 p. m. de su reloj. De madrugada no se avisa a nadie
// Las horas de cada persona, calculadas por la app: de una a cinco, entre las 6 a. m. y las 11 p. m.
export const horas = (x: unknown): number[] | null => Array.isArray(x) && x.length > 0 && x.length < 6 && x.every(h => Number.isInteger(h) && h >= DESDE && h < 24) ? [...new Set(x as number[])].sort((a, b) => a - b) : null;
const OLVIDO = 30; // días sin abrir la app: se deja de avisar y se borra
const TOPE = 5000;

export const lista = () => getStore({ name: "celulares", consistency: "strong" });

// Las claves se crean solas la primera vez y no salen de aquí. La pública es la que usa cada celular para crear su buzón
export const claves = async (): Promise<{ publicKey: string; privateKey: string }> => {
  const s = getStore({ name: "claves", consistency: "strong" });
  const hay = await s.get("vapid", { type: "json" });
  if (hay) return hay;
  await s.setJSON("vapid", generateVAPIDKeys(), { onlyIfNew: true }); // si dos llegan a la vez, gana la primera
  return s.get("vapid", { type: "json" });
};

// Solo buzones de verdad: Google, Apple, Mozilla y Microsoft. Así nadie usa esto para llamar a otra dirección
const BUZONES = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
export const direccion = (x: any): Direccion | null => {
  try {
    const u = new URL(x.endpoint), { p256dh, auth } = x.keys, b = /^[\w-]+=*$/;
    if (u.protocol !== "https:" || u.port || !BUZONES.test(u.hostname) || x.endpoint.length > 1000) return null;
    if (!b.test(p256dh) || p256dh.length > 120 || !b.test(auth) || auth.length > 40) return null;
    return { endpoint: u.href, keys: { p256dh, auth } };
  } catch { return null; }
};

const partes = (zona: string, d: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map(p => [p.type, p.value]));
export const reloj = (zona: string, d = new Date()) => { const p = partes(zona, d); return { dia: `${p.year}-${p.month}-${p.day}`, hora: +p.hour, resta: 86400 - p.hour * 3600 - p.minute * 60 }; }; // resta: segundos hasta la medianoche
export const zona = (z: unknown): string | null => { try { if (typeof z !== "string" || z.length > 60 || !/^[\w+/-]+$/.test(z)) return null; reloj(z); return z; } catch { return null; } };
export const llave = (z: string, endpoint: string) => `${z.replace(/\//g, "~")}/${createHash("sha256").update(endpoint).digest("hex")}`;
export const lleno = async () => { let n = 0; for await (const p of lista().list({ paginate: true })) if ((n += p.blobs.length) >= TOPE) return true; return false; };

type Envia = (s: Direccion, t: string, o: object) => Promise<unknown>;
const correo: Envia = (s, t, o) => sendNotification(s, t, o as any);
// true: llegó al buzón. false: ese buzón ya no existe
export const manda = async (s: Direccion, que: object, envia = correo, dura = 4 * 3600) => {
  const k = await claves();
  try { await envia(s, JSON.stringify(que), { TTL: Math.min(dura, 4 * 3600), urgency: "normal", topic: "reto", vapidDetails: { subject: PAGINA + "/te-toca/", ...k } }); return true; }
  catch (e: any) { if (e?.statusCode === 404 || e?.statusCode === 410) return false; throw e; }
};

// El saludo sale apenas se crea el buzón, y a veces Google todavía responde que no existe (pasó con el primer celular). Se insiste unos segundos antes de darlo por perdido
export const saluda = async (s: Direccion, envia = correo, esperas = [0, 1000, 1800, 2700]) => {
  for (const ms of esperas) { if (ms) await new Promise(r => setTimeout(r, ms)); if (await manda(s, { t: "hola" }, envia)) return true; }
  return false;
};

// A quienes les dio una de sus horas y todavía les falta un reto. Una sola vez por cada hora, y nunca pasada la medianoche
export const reparte = async (ahora = new Date(), envia = correo) => {
  const l = lista(), r = { avisados: 0, hechos: 0, borrados: 0, fallas: 0 }, { directories } = await l.list({ directories: true });
  for (const d of directories) {
    const z = d.replace(/\/$/, "").replace(/~/g, "/"), t = reloj(z, ahora);
    if (t.hora < DESDE) continue;
    const { blobs } = await l.list({ prefix: d.endsWith("/") ? d : d + "/" });
    for (let i = 0; i < blobs.length; i += 25) await Promise.all(blobs.slice(i, i + 25).map(async ({ key }) => {
      const c = await l.get(key, { type: "json" }) as Celular | null; if (!c) return;
      if (Date.parse(t.dia) - Date.parse(c.v) > OLVIDO * 864e5) { await l.delete(key); r.borrados++; return; }
      if (!(c.a || [HORA]).includes(t.hora)) return;
      if (c.h === t.dia) { r.hechos++; return; }
      const e = `${t.dia} ${t.hora}`; if (c.e === e) return;
      try { if (await manda(c.s, { t: "reto" }, envia, t.resta)) { await l.setJSON(key, { ...c, e }); r.avisados++; } else { await l.delete(key); r.borrados++; } }
      catch (e: any) { r.fallas++; console.error("No se pudo avisar", e?.statusCode || e?.message); }
    }));
  }
  return r;
};

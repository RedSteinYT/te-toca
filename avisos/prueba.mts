// Prueba los avisos sin internet: lista de celulares de mentira y un correo que solo anota lo que saldría
import { BlobsServer } from "@netlify/blobs/server";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
const s = new BlobsServer({ directory: await mkdtemp(tmpdir() + "/avisos-"), token: "x" }), { port } = await s.start();
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: `http://localhost:${port}`, uncachedEdgeURL: `http://localhost:${port}`, siteID: "prueba", token: "x" })).toString("base64");
const C = await import("./lib/comun.mts"), F = (await import("./netlify/functions/avisos.mts")).default;
let mal = 0; const ok = (q: string, b: unknown) => { console.log((b ? "bien " : "MAL  ") + q); if (!b) mal++; };
const K = { p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM", auth: "tBHItJI5svbpez7KI4CCXg" }, dir = (n: number | string) => ({ endpoint: "https://fcm.googleapis.com/fcm/send/" + n, keys: K });
const pide = async (q: string, c?: any, o: any = {}) => { const r = await F(new Request("https://a.b/" + q, c === undefined ? o : { method: "POST", headers: { origin: C.PAGINA }, body: typeof c === "string" ? c : JSON.stringify(c), ...o }) as any); return [r.status, r.status === 204 ? null : await r.json(), r.headers] as [number, any, Headers]; };
const Z = "America/Lima", a = await pide("clave"), b = await pide("clave"); ok("la clave pública se crea una vez y no cambia", a[1].k.length > 80 && a[1].k === b[1].k && !JSON.stringify(a[1]).includes("private"));
const dos = await Promise.all([C.claves(), C.claves()]); ok("dos a la vez reciben la misma", dos[0].publicKey === dos[1].publicKey);
ok("permiso solo para nuestra página", a[2].get("access-control-allow-origin") === C.PAGINA && (await pide("anota", undefined, { method: "OPTIONS" }))[0] === 204);
ok("anotarse", (await pide("anota", { s: dir(1), z: Z }))[0] === 200); await pide("anota", { s: dir(1), z: Z }); ok("anotarse dos veces no duplica", (await C.lista().list()).blobs.length === 1);
for (const [q, c, e] of [["otra página", undefined, 403], ["sin formato", "hola", 400], ["zona inventada", { s: dir(9), z: "Marte/Norte" }, 400], ["dirección que no es un buzón", { s: { endpoint: "https://ejemplo.com/x", keys: K }, z: Z }, 400], ["dirección interna", { s: { endpoint: "https://127.0.0.1/x", keys: K }, z: Z }, 400], ["buzón falso", { s: { endpoint: "https://fcm.googleapis.com.malo.com/x", keys: K }, z: Z }, 400], ["claves raras", { s: { endpoint: "https://fcm.googleapis.com/x", keys: { p256dh: "<a>", auth: "b" } }, z: Z }, 400], ["enorme", "x".repeat(4000), 413]] as any[]) ok("rechaza: " + q, (await pide("anota", c ?? { s: dir(9), z: Z }, c === undefined ? { headers: { origin: "https://malo.com" } } : {}))[0] === e);
ok("acepta iPhone y Firefox", C.direccion({ endpoint: "https://web.push.apple.com/abc", keys: K }) && C.direccion({ endpoint: "https://updates.push.services.mozilla.com/wpush/v2/abc", keys: K }));
await pide("anota", { s: dir(1), z: "Europe/Madrid", antes: { s: dir(1), z: Z } }); let L = (await C.lista().list()).blobs.map(x => x.key); ok("si viaja, cambia de zona sin duplicarse", L.length === 1 && L[0].startsWith("Europe~Madrid/")); await pide("anota", { s: dir(1), z: Z, antes: { s: dir(1), z: "Europe/Madrid" } });
// el reparto
await pide("anota", { s: dir(2), z: Z, hecho: true }); await pide("anota", { s: dir(3), z: "Europe/Madrid" }); await pide("anota", { s: dir("muerto"), z: Z });
const hoy = C.reloj(Z).dia, h = (H: number, d = hoy) => new Date(`${d}T${String(H).padStart(2, "0")}:00:07-05:00`), sale: string[] = [], correo = async (s: any, t: string, o: any) => { if (s.endpoint.endsWith("muerto")) throw { statusCode: 410 }; if (!o.vapidDetails.privateKey) throw 1; sale.push(s.endpoint.split("/").pop() + t); };
await C.reparte(h(18), correo); ok("a las 6 p. m. no sale nada en Lima", !sale.some(x => x[0] === "1")); sale.length = 0;
const r = await C.reparte(h(19), correo); ok("a las 7 p. m. solo a quien le falta: " + JSON.stringify([sale, r]), sale.length === 1 && sale[0] === '1{"t":"reto"}' && r.hechos === 1 && r.borrados === 1);
await C.reparte(h(19), correo); ok("si se repite la hora, no insiste", sale.length === 1);
const man = new Date(h(19).getTime() + 864e5); await C.reparte(man, correo); ok("al día siguiente sale otra vez, y también al que ayer cumplió", sale.length === 3);
sale.length = 0; const mad = new Date(`${C.reloj("Europe/Madrid").dia}T19:00:00+01:00`); await C.reparte(mad, correo); ok("en Madrid sale a sus 7 p. m.", sale.join() === '3{"t":"reto"}');
const l31 = new Date(h(19).getTime() + 32 * 864e5), r2 = await C.reparte(l31, correo); ok("un mes sin abrir la app: se deja de avisar y se borra", r2.borrados === 2 && !r2.avisados);
await pide("anota", { s: dir(5), z: Z }); await pide("borra", { s: dir(5), z: Z }); ok("al apagarlos no queda nada", !(await C.lista().list({ prefix: "America~Lima/" })).blobs.length);
// el saludo a un buzón recién creado
let n = 0; const tarda = (k: number) => async () => { if (++n <= k) throw { statusCode: 410 }; }; ok("si el buzón nuevo tarda en despertar, insiste", await C.saluda(dir(6), tarda(2), [0, 5, 5, 5]) && n === 3); n = 0; ok("si de verdad no existe, lo dice", !(await C.saluda(dir(6), tarda(99), [0, 5, 5, 5])) && n === 4);
ok("si falla por otra cosa, no insiste a ciegas", await C.saluda(dir(6), async () => { throw { statusCode: 500 }; }, [0, 5]).then(() => false, () => true));
// la app cree estar anotada, pero su buzón murió y aquí ya se borró
await pide("anota", { s: dir("muerto"), z: Z }); ok("mientras está anotada, todo normal", !(await pide("anota", { s: dir("muerto"), z: Z, ya: true }))[1].otra); await C.reparte(h(19), correo); const x1 = await pide("anota", { s: dir("muerto"), z: Z, ya: true }); ok("si se borró, le pide un buzón nuevo y no guarda el viejo", x1[1].otra === 1 && !(await C.lista().list({ prefix: "America~Lima/" })).blobs.length);
await pide("anota", { s: dir(8), z: Z }); ok("si solo cambió de zona, no pide nada", !(await pide("anota", { s: dir(8), z: "Europe/Madrid", ya: true, antes: { s: dir(8), z: Z } }))[1].otra);
await s.stop(); console.log(mal ? `MAL [${mal}]` : "TODO BIEN"); process.exit(mal ? 1 : 0);

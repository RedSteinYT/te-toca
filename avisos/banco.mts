// Banco de pruebas: las funciones de verdad con una lista de mentira y un correo que solo anota lo que saldría. Lo usa pruebas/avisos_antes.py
import { createServer } from "node:http";
import { BlobsServer } from "@netlify/blobs/server";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
const s = new BlobsServer({ directory: await mkdtemp(tmpdir() + "/banco-"), token: "x" }), { port } = await s.start();
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: `http://localhost:${port}`, uncachedEdgeURL: `http://localhost:${port}`, siteID: "prueba", token: "x" })).toString("base64");
const C = await import("./lib/comun.mts"), F = (await import("./netlify/functions/avisos.mts")).default;
createServer(async (q, r) => {
  const t: Buffer[] = []; for await (const x of q) t.push(x as Buffer); const u = new URL(q.url!, "http://x"), di = (o: unknown) => { r.setHeader("content-type", "application/json"); r.end(JSON.stringify(o)); };
  if (u.pathname === "/_lista") { const L = []; for (const { key } of (await C.lista().list()).blobs) L.push({ key, ...await C.lista().get(key, { type: "json" }) as object }); return di(L); }
  if (u.pathname === "/_hora") { const sale: string[] = []; const n = await C.reparte(new Date(u.searchParams.get("t")!), async x => { sale.push(x.endpoint); }); return di({ sale, n }); }
  let b = Buffer.concat(t).toString(); if (b) { const o = JSON.parse(b); delete o.hola; b = JSON.stringify(o); } // el saludo saldría a internet: aquí se da por enviado
  const p = await F(new Request("https://a.b" + q.url, { method: q.method, headers: { origin: C.PAGINA, "content-type": "application/json" }, ...(q.method === "POST" ? { body: b } : {}) }) as any); r.statusCode = p.status; p.headers.forEach((v, k) => r.setHeader(k, v)); r.end(await p.text());
}).listen(8796, () => console.log("listo"));

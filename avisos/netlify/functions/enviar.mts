// Cada hora en punto mira en qué lugares son las 7 p. m. y avisa a quienes les falta un reto
import type { Config } from "@netlify/functions";
import { reparte } from "../../lib/comun.mts";

export default async () => { console.log("Avisos", JSON.stringify(await reparte())); };

export const config: Config = { schedule: "0 * * * *" }; // 00:00 UTC son las 7 p. m. en Lima

// Cada hora en punto mira a quiénes les dio una de las horas que eligieron y les falta un reto
import type { Config } from "@netlify/functions";
import { reparte } from "../../lib/comun.mts";

export default async () => { console.log("Avisos", JSON.stringify(await reparte())); };

export const config: Config = { schedule: "0 * * * *" };

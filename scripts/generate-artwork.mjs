#!/usr/bin/env node
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildColoringPrompt, generateArtworkSchema } from "../src/lib/art/svg-generator.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const envFile of [".env", ".env.local"]) {
  const full = join(ROOT, envFile);
  if (existsSync(full)) process.loadEnvFile(full);
}

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : undefined;
};

const topic = flag("--prompt") || "lunar station with a red planet nearby";
const id = flag("--id") || "generated_artwork";
const title = flag("--title") || "Generated coloring scene";
const out = flag("--out");
const offline = args.includes("--offline");

const fallback = {
  id,
  title,
  viewBox: "0 0 480 300",
  validationMode: "free-expression",
  regions: [
    { id: "earth_far", label: "Earth, far away", tag: "circle", attrs: { cx: "70", cy: "60", r: "22" } },
    { id: "red_planet", label: "Red planet", tag: "circle", attrs: { cx: "370", cy: "85", r: "58" } },
    { id: "planet_crater_1", label: "Big crater on the red planet", tag: "circle", attrs: { cx: "350", cy: "65", r: "12" } },
    { id: "planet_crater_2", label: "Small crater on the red planet", tag: "circle", attrs: { cx: "392", cy: "92", r: "9" } },
    { id: "moon_ground", label: "Moon ground", tag: "path", attrs: { d: "M0,230 Q120,205 240,225 T480,215 L480,300 L0,300 Z" } },
    { id: "solar_panel_left", label: "Left solar panel", tag: "polygon", attrs: { points: "60,150 148,156 148,192 52,192" } },
    { id: "solar_panel_right", label: "Right solar panel", tag: "polygon", attrs: { points: "302,156 390,150 398,192 302,192" } },
    { id: "station_module", label: "Station module", tag: "rect", attrs: { x: "150", y: "178", width: "150", height: "52", rx: "6" } },
    { id: "station_dome", label: "Station dome", tag: "path", attrs: { d: "M165,178 A60,60 0 0 1 285,178 Z" } },
    { id: "station_window", label: "Station window", tag: "circle", attrs: { cx: "225", cy: "150", r: "17" } },
    { id: "airlock_door", label: "Airlock door", tag: "rect", attrs: { x: "205", y: "196", width: "40", height: "34", rx: "4" } },
    { id: "antenna_dish", label: "Antenna dish", tag: "path", attrs: { d: "M203,108 Q225,134 247,108 Z" } },
  ],
};

const result = await generateArtworkSchema({
  prompt: buildColoringPrompt(topic),
  id,
  title,
  fallback,
  apiKey: offline ? "" : process.env.QUIVERAI_API_KEY,
});

const json = `${JSON.stringify(result.schema, null, 2)}\n`;
if (out) {
  writeFileSync(resolve(process.cwd(), out), json, "utf8");
} else {
  process.stdout.write(json);
}
console.error(`generate-artwork: source=${result.source}${result.reason ? ` (${result.reason})` : ""}, regions=${result.schema.regions.length}`);

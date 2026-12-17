import type { ArtworkSchema, Region } from "../ArtCanvasEngine";

/** Back to front. Later regions paint over earlier ones, so small parts sit on big ones. */
export const LUNAR_REGIONS: Region[] = [
  { id: "earth_far", label: "Earth, far away", tag: "circle", attrs: { cx: "70", cy: "60", r: "22" } },
  { id: "red_planet", label: "Red planet", tag: "circle", attrs: { cx: "370", cy: "85", r: "58" } },
  { id: "planet_crater_1", label: "Big crater on the red planet", tag: "circle", attrs: { cx: "350", cy: "65", r: "12" } },
  { id: "planet_crater_2", label: "Small crater on the red planet", tag: "circle", attrs: { cx: "392", cy: "92", r: "9" } },
  {
    id: "moon_ground",
    label: "Moon ground",
    tag: "path",
    attrs: { d: "M0,230 Q120,205 240,225 T480,215 L480,300 L0,300 Z" },
  },
  { id: "solar_panel_left", label: "Left solar panel", tag: "polygon", attrs: { points: "60,150 148,156 148,192 52,192" } },
  { id: "solar_panel_right", label: "Right solar panel", tag: "polygon", attrs: { points: "302,156 390,150 398,192 302,192" } },
  { id: "station_module", label: "Station module", tag: "rect", attrs: { x: "150", y: "178", width: "150", height: "52", rx: "6" } },
  { id: "station_dome", label: "Station dome", tag: "path", attrs: { d: "M165,178 A60,60 0 0 1 285,178 Z" } },
  { id: "station_window", label: "Station window", tag: "circle", attrs: { cx: "225", cy: "150", r: "17" } },
  { id: "airlock_door", label: "Airlock door", tag: "rect", attrs: { x: "205", y: "196", width: "40", height: "34", rx: "4" } },
  { id: "antenna_dish", label: "Antenna dish", tag: "path", attrs: { d: "M203,108 Q225,134 247,108 Z" } },
];

export const LUNAR_STATION_SCHEMA: ArtworkSchema = {
  id: "lunar_station_red_planet",
  title: "Lunar station with a red planet nearby",
  viewBox: "0 0 480 300",
  validationMode: "free-expression",
  regions: LUNAR_REGIONS,
};

import type { ArtworkSchema } from "../ArtCanvasEngine";
import { LUNAR_REGIONS } from "./lunar-station";

const BLUE = "#3d6cff";
const CORAL = "#ef5d52";

/** Same geometry, guided-match: even sums are Blue, odd sums are Coral. [sum label, x, y, target] */
const RULE: Record<string, [string, number, number, string]> = {
  earth_far: ["2+2", 70, 60, BLUE],
  red_planet: ["3+2", 370, 85, CORAL],
  planet_crater_1: ["4+4", 350, 65, BLUE],
  planet_crater_2: ["1+2", 392, 92, CORAL],
  moon_ground: ["6+6", 240, 265, BLUE],
  solar_panel_left: ["5+4", 100, 174, CORAL],
  solar_panel_right: ["7+3", 350, 174, BLUE],
  station_module: ["8+1", 175, 212, CORAL],
  station_dome: ["5+5", 225, 128, BLUE],
  station_window: ["2+1", 225, 150, CORAL],
  airlock_door: ["9+3", 225, 213, BLUE],
  antenna_dish: ["6+1", 225, 114, CORAL],
};

export const LUNAR_STATION_GUIDED_SCHEMA: ArtworkSchema = {
  id: "lunar_station_red_planet_guided",
  title: "Lunar station: even sums Blue, odd sums Coral",
  viewBox: "0 0 480 300",
  validationMode: "guided-match",
  regions: LUNAR_REGIONS.map((r) => {
    const [hintText, x, y, targetColor] = RULE[r.id];
    return { ...r, hintText, labelCoords: { x, y }, targetColor };
  }),
};

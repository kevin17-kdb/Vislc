import { javascript } from "./javascript";
import { data } from "./data";
import { systems } from "./systems";
import { infra } from "./infra";
import { ai } from "./ai";
export const courses = [javascript, ...data, ...systems, ...infra, ...ai];
export function level(index: number, length: number) {
  return ["Basics", "Intermediate", "Advanced"][
    Math.floor((index * 3) / length)
  ];
}

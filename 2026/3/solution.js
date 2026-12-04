import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const processed = input.split(/\r?\n/)
const n = processed.length;
const m = processed[0].length;


runParts(
  () => partOne(processed, n, m),
  () => partTwo(processed, n, m)
);

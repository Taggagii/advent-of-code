import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput();
const processed = input.split(/\r?\n/)
const n = processed.length;
const m = processed[0].length;

solution.runParts(
  () => partOne(processed, n, m),
  () => partTwo(processed, n, m)
);

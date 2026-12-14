import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput();

solution.runParts(
  () => partOne(input), 
  () => partTwo(input)
);

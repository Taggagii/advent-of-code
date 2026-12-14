import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput();
const commands = input.trim().split(' ')

solution.runParts(
  () => partOne(commands), 
  () => partTwo(commands)
);

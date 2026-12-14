import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput();
const lines = input.trim().split('\n');

solution.runParts(() => partOne(lines), () => partTwo(lines));

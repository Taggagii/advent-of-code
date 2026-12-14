import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput();
const values = input.trim().split('\n').map((line) => line.trim().split(''));

solution.runParts(() => partOne(values), () => partTwo(values));

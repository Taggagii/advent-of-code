import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput();
const rows = input.split('\n').map((row) => row.split(''));

solution.runParts(() => partOne(rows), () => partTwo(rows));

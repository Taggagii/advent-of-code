import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput().trim();
const ranges = input.split(',').map((range) => range.split('-'));

solution.runParts(() => partOne(ranges));

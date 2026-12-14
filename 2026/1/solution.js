import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput().split('\n');

const counts = {};

input.forEach((value) => {
  counts[value] = {count: (counts[value]?.count ?? 0) + 1, value};
});

solution.runParts(() => partOne(counts), () => partTwo(counts));


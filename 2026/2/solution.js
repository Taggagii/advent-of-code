import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const pattern = solution.readInput().trim().split('');

const mapping = {
  'r': 0,
  'o': 1,
  'y': 2, 
  'g': 3, 
  'b': 4,
  'v': 5,
};

solution.runParts(() => partOne(pattern, mapping), () => partTwo(pattern, mapping));

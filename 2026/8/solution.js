import Solution from "#tooling/helpers/solution";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const solution = new Solution(import.meta.dirname);
const input = solution.readInput()
  .trim()
  .split(/\r?\n/)
  .reduce((mapping, param) => {
    const { groups } = param.match(/(?<key>[a-zA-Z]+): (?<value>.*)/);
    const key = groups.key.toLowerCase()
    mapping[key] = (key === "seed") ? groups.value : Number(groups.value);

    return mapping;
  }, {});
;


solution.runParts(
  () => partOne(input), 
  () => partTwo(input)
);

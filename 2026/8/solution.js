import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname)
  .trim()
  .split(/\r?\n/)
  .reduce((mapping, param) => {
    const { groups } = param.match(/(?<key>[a-zA-Z]+): (?<value>.*)/);
    const key = groups.key.toLowerCase()
    mapping[key] = (key === "seed") ? groups.value : Number(groups.value);

    return mapping;
  }, {});
;


runParts(
  () => partOne(input), 
  () => partTwo(input)
);

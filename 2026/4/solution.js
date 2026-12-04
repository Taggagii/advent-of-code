import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname)
  .trim()
  .split(/\r?\n/);

runParts(
  () => partOne(input), 
  () => partTwo(input)
);

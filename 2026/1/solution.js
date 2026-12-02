import { readInput } from "../../utils/input.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname).split('\n');

const counts = {};

input.forEach((value) => {
  counts[value] = {count: (counts[value]?.count ?? 0) + 1, value};
});

partOne(counts);
partTwo(counts);


import inputUtil from "../../utils/input.cjs";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = inputUtil.readInput(import.meta.url).split('\n');

const counts = {};

input.forEach((value) => {
  counts[value] = {count: (counts[value]?.count ?? 0) + 1, value};
});

partOne(counts);
partTwo(counts);


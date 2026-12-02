import fs from "node:fs";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = fs.readFileSync('inputs/input-1.txt', 'utf8').split('\n');

const counts = {};

input.forEach((value) => {
  counts[value] = {count: (counts[value]?.count ?? 0) + 1, value};
});

partOne(counts);
partTwo(counts);


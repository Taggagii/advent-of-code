import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const values = input.trim().split('\n').map((line) => line.trim().split(''));

runParts(() => partOne(values), () => partTwo(values));

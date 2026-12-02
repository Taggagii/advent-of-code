import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const rows = input.split('\n').map((row) => row.split(''));

runParts(() => partOne(rows), () => partTwo(rows));

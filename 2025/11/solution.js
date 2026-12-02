import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const lines = input.trim().split('\n');

runParts(() => partOne(lines), () => partTwo(lines));

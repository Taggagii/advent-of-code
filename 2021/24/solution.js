import { readInput } from "../../utils/input.js";
import { runParts } from "../../utils/runParts.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const lines = readInput(import.meta.dirname).trim().split(/\r?\n/);

runParts(() => partOne(lines), () => partTwo(lines));

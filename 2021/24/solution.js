import { readInput } from "../../utils/input.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const lines = readInput(import.meta.dirname).trim().split(/\r?\n/);

partOne(lines);
partTwo(lines);

import { readInput } from "../../utils/input.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const lines = input.trim().split('\n');

partOne(lines);
partTwo(lines);

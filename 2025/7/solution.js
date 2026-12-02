import { readInput } from "../../utils/input.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const rows = input.split('\n').map((row) => row.split(''));

partOne(rows);
partTwo(rows);

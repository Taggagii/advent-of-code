import { readInput } from "../../utils/input.js";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const input = readInput(import.meta.dirname);
const values = input.trim().split('\n').map((line) => line.trim().split(''));

partOne(values);
partTwo(values);

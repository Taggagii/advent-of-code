import { readInput } from "../../utils/input.js";
import { partOne } from "./partOne.js";

const input = readInput(import.meta.dirname).trim();
const ranges = input.split(',').map((range) => range.split('-'));

partOne(ranges);

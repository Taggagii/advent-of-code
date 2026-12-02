import inputUtil from "../../utils/input.cjs";
import { partOne } from "./partOne.js";
import { partTwo } from "./partTwo.js";

const pattern = inputUtil.readInput(import.meta.url).trim().split('');

const mapping = {
  'r': 0,
  'o': 1,
  'y': 2, 
  'g': 3, 
  'b': 4,
  'v': 5,
};

partOne(pattern, mapping);
partTwo(pattern, mapping);

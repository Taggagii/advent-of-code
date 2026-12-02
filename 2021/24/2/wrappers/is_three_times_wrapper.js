import { readFileSync } from "node:fs";
import ALU from "../alu.js";

const lines = readFileSync(new URL("../inputs/test-is_three_times.txt", import.meta.url), 'utf8').split('\n')

const isThreeTimesWrapper = (numbers) => {
  const alu = new ALU(numbers);

  for (const line of lines) {
    alu.step(line, undefined);
  }

  return {answer: (alu.vars.z === 1), alu}
}

export default isThreeTimesWrapper;


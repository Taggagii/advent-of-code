import { readFileSync } from "node:fs";
import ALU from "../alu.js";

const lines = readFileSync(new URL("../inputs/test-to_bin.txt", import.meta.url), 'utf8').split('\n')

const toBin = (numbers) => {
  const alu = new ALU(numbers);

  for (const line of lines) {
    alu.step(line);
  }

  return {alu}
}

export default toBin;


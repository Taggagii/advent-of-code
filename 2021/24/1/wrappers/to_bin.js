const fs = require("node:fs");
const ALU = require("../ALU.js");

const lines = fs.readFileSync("programs/to_bin.txt", 'utf8').split('\n')

const toBin = (numbers) => {
  const alu = new ALU(numbers);

  for (const line of lines) {
    alu.step(line);
  }

  return {alu}
}

module.exports = toBin;


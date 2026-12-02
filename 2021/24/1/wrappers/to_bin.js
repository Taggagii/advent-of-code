const fs = require("node:fs");
const ALU = require("../alu.js");

const lines = fs.readFileSync(`${__dirname}/../inputs/test-to_bin.txt`, 'utf8').split('\n')

const toBin = (numbers) => {
  const alu = new ALU(numbers);

  for (const line of lines) {
    alu.step(line);
  }

  return {alu}
}

module.exports = toBin;


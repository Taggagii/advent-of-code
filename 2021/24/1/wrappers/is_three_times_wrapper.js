const fs = require("node:fs");
const ALU = require("../alu.js");

const lines = fs.readFileSync(`${__dirname}/../inputs/test-is_three_times.txt`, 'utf8').split('\n')

const isThreeTimesWrapper = (numbers) => {
  const alu = new ALU(numbers);

  for (const line of lines) {
    alu.step(line, undefined);
  }

  return {answer: (alu.vars.z === 1), alu}
}

module.exports = isThreeTimesWrapper;


const ALU = require("../alu.js");

const monad = (lines) => {
  const alu = new ALU(lines);
  alu.run((a) => a.vars.z === 0);
  console.log(alu.numSoFar)
}

module.exports = monad;


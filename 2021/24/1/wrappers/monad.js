const fs = require("node:fs");
const ALU = require("../ALU.js");

const lines = fs.readFileSync("programs/monad.txt", 'utf8').split('\n')
const monad = () => {
  const alu = new ALU(lines);
  alu.run((a) => a.vars.z === 0);
  console.log(alu.numSoFar)
}

module.exports = monad;


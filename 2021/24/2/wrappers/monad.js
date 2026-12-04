import ALU from "../alu.js";

const monad = (lines) => {
  const alu = new ALU(lines);
  alu.run((a) => a.vars.z === 0);
  console.log(alu.numSoFar)
  return alu.numSoFar;
}

export default monad;


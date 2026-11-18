const fs = require("node:fs");
const ALU = require("./ALU.js");

const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n')

const main = (numbers) => {
  const alu = new ALU(numbers);

  for (const line of lines) {
    // console.log(line)
    // console.log(line, alu.vars);
    alu.step(line);
    // console.log(alu.vars)
    // console.log();
  }

  if (alu.vars.z === 0) {
    console.log(numbers, 'valid')
  } else {
    console.log(numbers, 'invalid')
  }
}

// main(process.argv.slice(3).map(n => Number(n)));
for (let i = 99999999999999; i >= 10000000000000; --i) {
  main(i.toString().split('').map((x) => Number(x)))
}


const fs = require("node:fs");

const pattern = fs.readFileSync('inputs/input.txt', 'utf-8').trim().split('');
console.log('pattern:', pattern)

const mapping = {
  'r': 0,
  'o': 1,
  'y': 2, 
  'g': 3, 
  'b': 4,
  'v': 5,
};

const summation = pattern.reduce((acc, cur) => {
  console.log(`Letter is ${cur} pos ${acc} adding ${((6 - (acc % 6) + mapping[cur]) % 6 || 6)}`)
  return acc + ((6 - (acc % 6) + mapping[cur]) % 6 || 6)
}, 0);

console.log(summation)

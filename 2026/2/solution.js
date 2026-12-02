const fs = require("node:fs");

const pattern = fs.readFileSync('inputs/input.txt', 'utf-8').trim().split('');

const mapping = {
  'r': 0,
  'o': 1,
  'y': 2, 
  'g': 3, 
  'b': 4,
  'v': 5,
};

const partOne = () => {
  console.log('pattern:', pattern.join(''))

  const summation = pattern.reduce((acc, cur) => {
    console.log(`Letter is ${cur} pos ${acc} adding ${((6 - (acc % 6) + mapping[cur]) % 6 || 6)}`)
    return acc + ((6 - (acc % 6) + mapping[cur]) % 6 || 6)
  }, 0);

  console.log(summation)
};

const partTwo = () => {
  console.log('pattern:', pattern.join(''))

  const counts = new Uint32Array(6)
  pattern.forEach((letter) => counts[mapping[letter]]++);
  console.log(counts)

  let sum = counts[0] * 6;
  for (let i = 5; i > 0; --i) {
    sum += 6 * Math.max(0, counts[i] - 1) + (counts[i] && (6 - (sum % 6) + i) % 6);
  }

  console.log(sum)
};

partOne()
partTwo()

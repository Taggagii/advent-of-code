const fs = require("node:fs")

const input = fs.readFileSync('inputs/input-1.txt', 'utf8').split('\n');

const counts = {};

input.forEach((value) => {
  counts[value] = {count: (counts[value]?.count ?? 0) + 1, value};
});

const partOne = () => {
  console.log(Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 3).map((a) => Number(a.value)).reduce((cur, acc) => cur * acc), 1)
}

const partTwo = () => {
  console.log(Object.values(counts)
    .sort((a, b) => a.count - b.count)
    .slice(0, 3).map((a) => Number(a.value))
    .reduce((cur, acc) => cur * acc), 1)
}

partOne()
partTwo()


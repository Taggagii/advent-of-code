import { functionParser } from "./partOne.js"

const frontierWithMaxDigitCount = (functions, maxDigits) => {
  const maxNumber = Number('9'.repeat(maxDigits));
  const LOG = false
  let below = [0];
  const allNumbers = new Set(below);

  while (below.length > 0) {
    const number = below.shift()

    for (let f = 0; f < functions.length; ++f) {
      const result = functions[f](number);
      if (result <= maxNumber && !allNumbers.has(result)) {
        below.push(result);
        allNumbers.add(result);
      }
    }
  }

  const thing = [...allNumbers].sort((a, b) => a - b);
  LOG && console.log(thing);

  return [...allNumbers].reduce((sum, cur) => sum + cur, 0);
}

export const partTwo = (input) => {
  const functions = functionParser(input);

  const count = frontierWithMaxDigitCount(functions, 4);
  console.log({count});

  return count;
};

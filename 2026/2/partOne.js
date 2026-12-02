export const partOne = (pattern, mapping) => {
  console.log('pattern:', pattern.join(''))

  const summation = pattern.reduce((acc, cur) => {
    console.log(`Letter is ${cur} pos ${acc} adding ${((6 - (acc % 6) + mapping[cur]) % 6 || 6)}`)
    return acc + ((6 - (acc % 6) + mapping[cur]) % 6 || 6)
  }, 0);

  console.log(summation)
};


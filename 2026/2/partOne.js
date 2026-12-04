export const partOne = (pattern, mapping) => {
  console.log('pattern:', pattern.join(''))

  const summation = pattern.reduce((acc, cur) => {
    return acc + ((6 - (acc % 6) + mapping[cur]) % 6 || 6)
  }, 0);

  console.log(summation)
  return summation;
};


export const partTwo = (pattern, mapping) => {
  console.log('pattern:', pattern.join(''))

  const counts = new Uint32Array(6)
  pattern.forEach((letter) => counts[mapping[letter]]++)
  const newCounts = counts
    .map((thing) => !Boolean(thing))
    .reduce((a, c) => (a + c), 0);
  // console.log(counts)

  // let sum = counts[0] * 6;
  
  // for (let i = 5; i > 0; --i) {
  //   sum += 6 * Math.max(0, counts[i] - 1) + (counts[i] && (6 - (sum % 6) + i) % 6);
  // }

  // console.log(sum)
};

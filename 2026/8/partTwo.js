const letterAtIndex = (i, seed) => {
  if (i < seed.length) {
    // console.log(`${i} is from seed element ${i}`)
    return seed[i];
  }

  const value = (1 + Math.sqrt(1 + 8 * (i - seed.length))) / 2
  const N = Math.floor(value);
  const delta = N - Math.floor((value - N) * N) - 1;

  // console.log(`${i} is from ${N} window element ${delta}`)
  return letterAtIndex(N + delta - 1, seed)
}

export const partTwo = (input) => {
  console.log(input)

  let { seed, start, length } = input;
  start += 100000000000000;
  const s = performance.now();
  expandUntilSize(seed, Math.sqrt(100000000000000));
  const e = performance.now();

  console.log(e - s);

  const password = Array.from({ length }, (_, i) => letterAtIndex(start + i - 1, seed)).join('');

  console.log({ password });

  return password
};

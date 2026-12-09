const expandUntilSize = (string, desiredLength) => {
  let N = 0;
  while (string.length < desiredLength) {
    // console.log(string)
    const section = string.slice(N, N + N + 1).split("").reverse().join("");

    // console.log(string.length, N, 2 * N, string, section)
    // console.log(string)
    // console.log(`${' '.repeat(N)}^${' '.repeat(Math.max(0, N - 1))}^`)


    string += section
    N += 1;
  }
  // console.log(sections)


  return string;
};

const analyze = (seed, desiredLength) => {
  const string = expandUntilSize(seed, 10000000)

  // console.log(string)

  // const n = 999999
  // for (let p = 0; p < n; ++p) {
  //   console.log((p / n) * 100)
  //   let fails = false;
  //   for (let i = 0; i < string.length; ++i) {
  //     if (string[i % p] !== string[i]) {
  //       fails = true
  //       break
  //     }
  //   }
  //
  //   if (!fails) {
  //     console.log(`Period ${p} : ${fails}`)
  //     console.log(p);
  //     break;
  //   }
  // }

  // const amounts = [];
  // for (let letterIndex = 0; letterIndex < seed.length; ++letterIndex) {
  //   const indices = [];
  //   string.split('').forEach((letter, index) => {
  //     if (letter === seed.split('')[letterIndex]) {
  //       indices.push(index)
  //     }
  //   });
  //
  //   // console.log(indices)
  //   console.log(`${seed.split('')[letterIndex]}: ${indices.slice(0, 10)}... `);
  //   amounts.push(indices.length)
  // }

}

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

  const password = Array.from({ length }, (_, i) => letterAtIndex(start + i - 1, seed)).join('');

  console.log({ password });

  return password
};

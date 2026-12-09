const expandUntilSize = (string, desiredLength) => {
  let N = 0;
  while (string.length < desiredLength) {
    // console.log(string)
    string += string.slice(N, N + N + 1).split("").reverse().join("");
    N += 1;
  }
  return string;
};

export const partOne = (input) => {
  // console.log(input)

  const { seed, start, length } = input;

  const expanded = expandUntilSize(seed, start + length);
  // console.log(expanded)
  // console.log(seed)

  const answer = expanded.slice(start - 1, start + length - 1);
  console.log({ answer });

  return answer;
};

import { countBoxes } from "./utils.js";

export const partOne = (input, n, m) => {
  console.log('testing', input, n, m)
  const count = countBoxes(input, n, m);

  console.log(count)
  return count;
};

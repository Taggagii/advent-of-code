export const partTwo = (counts) => {
  console.log(Object.values(counts)
    .sort((a, b) => a.count - b.count)
    .slice(0, 3).map((a) => Number(a.value))
    .reduce((cur, acc) => cur * acc), 1)
};

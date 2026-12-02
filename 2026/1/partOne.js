export const partOne = (counts) => {
  console.log(Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 3).map((a) => Number(a.value)).reduce((cur, acc) => cur * acc), 1)
};


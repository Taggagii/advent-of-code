export const partOne = (counts) => {
  const answer = Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 3).map((a) => Number(a.value)).reduce((cur, acc) => cur * acc);
  console.log(answer, 1)
  return answer;
};


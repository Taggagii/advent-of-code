export function runParts(one, two) {
  const part = process.argv[3];

  const run = (part, solve) => {
    const answer = solve();
    process.send?.({ part, answer: typeof answer === "bigint" ? answer.toString() : answer });
  };

  if (part === undefined) {
    run("1", one);
    if (two) run("2", two);
    return;
  }

  const solve = part === "1" ? one : part === "2" ? two : undefined;
  if (!solve) throw new Error(`Part ${part} is not available`);
  run(part, solve);
}

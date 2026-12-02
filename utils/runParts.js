export function runParts(one, two) {
  const part = process.argv[3];

  if (part === undefined) {
    one();
    two?.();
    return;
  }

  const solve = part === "1" ? one : part === "2" ? two : undefined;
  if (!solve) throw new Error(`Part ${part} is not available`);
  solve();
}

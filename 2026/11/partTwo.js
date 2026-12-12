const parseLines = (lines) => {
  const commandPattern = new RegExp([
    "acc = ",
    "(?<A>(acc|-?\\d+))\\s",
    "(?<op>(\\+|-))\\s",
    "(?<B>(acc|-?\\d+))",
    "(?:\\sif acc\\s)?",
    "(?<conditionalOp>[<|>])?",
    "(?<conditionalB> -?\\d+)?",

  ].join(''));

  const commandLines = Array.from(lines, (line, i) => {
    // console.log(line)
    // console.log(line.match(commandPattern).groups);
    let { A, op, B, conditionalOp, conditionalB } = line.match(commandPattern).groups;
    A = Number(A);
    B = Number(B);
    conditionalB = Number(conditionalB);

    let conditionalFunction = () => true;
    if (conditionalOp !== undefined) {
      if (conditionalOp === "<") {
        conditionalFunction = (acc) => (acc < conditionalB);
      } else if (conditionalOp === ">") {
        conditionalFunction = (acc) => (acc > conditionalB);
      }
    }

    let inverse = undefined;

    if (op === "-") {
      inverse = (acc) => (A - acc);
    } else if (op === "+") {
      inverse = (acc) => (acc - B);
    }

    return {
      inverse,
      conditionalFunction,
    }
  });

  return commandLines;
}

export const partTwo = (input) => {
  const lines = input
    .trim()
    .split(/\r?\n/)

  const n = lines.length;
  const commands = parseLines(lines);
  // console.log("commands after", commands);

  let count = 0;

  let current = new Set();
  let next = new Set([2026]);

  // while (accsToFollow.length > 0) {
  for (let i = n - 1; i >= 0; --i) {
    console.log(`Processing command: ${i} with ${next.size} many options`);
    current = next;
    next = new Set();
    for (const acc of current) {
      // let { acc, i } = accsToFollow.shift(); // todo : determine if stack or queue better

      const { inverse, conditionalFunction } = commands[i];

      const a2 = acc;
      const b1a1 = inverse(a2);
      const b2a1 = a2;
      // console.log('~'.repeat(process.stdout.columns));
      // console.log("operating on:", i)
      // console.log("original command:", lines[i]);
      // console.log({
      //   a2,
      //   b1a1,
      //   b2a1,
      // })

      if (conditionalFunction()) { // no condition
        // console.log("No condition, just moving back")
        next.add(b1a1)
      } else { // is a condition

        if (conditionalFunction(b1a1)) {
          // console.log("Branch 1 is possible");
          next.add(b1a1)
        } 

        if (!conditionalFunction(b2a1)) {
          // console.log("Branch 2 is possible");
          next.add(b2a1)
        }
      }
    }
  }

  console.log({ count });

  return count;
};

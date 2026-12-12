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

const max = (values) => {
  let maxValue = -Infinity;
  for (const value of values) {
    maxValue = Math.max(maxValue, value);
  }

  return maxValue
}

const min = (values) => {
  let minValue = Infinity;
  for (const value of values) {
    minValue = Math.min(minValue, value);
  }

  return minValue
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
    const LOGGING = (i === 102);
    LOGGING && console.log(`Processing command: ${i} with ${next.size} many options`);
    current = [...next].sort((a, b) => a - b);
    next = new Set();
    let aTaken = 0
    let bTaken = 0
    let noneTaken = 0

    const { inverse, conditionalFunction } = commands[i];

    let aGroup = []
    let bGroup = []
    let bothGroup = []

    for (const acc of current) {

      const a2 = acc;
      const b1a1 = inverse(a2);
      const b2a1 = a2;

      if (conditionalFunction()) { // no condition
        next.add(b1a1)
      } else { // is a condition

        if (conditionalFunction(b1a1)) {
          next.add(b1a1)
        } 

        if (!conditionalFunction(b2a1)) {
          next.add(b2a1)
        }

        if (conditionalFunction(b1a1) && !conditionalFunction(b2a1)) {
          bothGroup.push(acc)
        } else if (conditionalFunction(b1a1)) {
          aGroup.push(acc);
        } else if (!conditionalFunction(b2a1)) {
          bGroup.push(acc);
        }
        

      }

    }

    LOGGING && console.log(lines[i])
    LOGGING && console.log("No condition:", noneTaken)
    LOGGING && console.log("Branch 1:", aTaken)
    LOGGING && console.log("Branch 2:", bTaken)
    LOGGING && console.log(`Branch 1 was taken alone ${aGroup.length} many times in range [${min(aGroup)} to ${max(aGroup)}]`)
    LOGGING && console.log(`Branch 2 was taken alone ${bGroup.length} many times in range [${min(bGroup)} to ${max(bGroup)}]`)
    LOGGING && console.log(`Both branches were taken ${bothGroup.length} many times in range [${min(bothGroup)} to ${max(bothGroup)}]`)

    LOGGING && console.log(aGroup.length);
    LOGGING && console.log(bGroup.length);
    LOGGING && console.log(bothGroup.length);
    LOGGING && console.log(aGroup);
    LOGGING && console.log(bGroup);
    LOGGING && console.log(bothGroup);
    LOGGING && console.log()

  }

    console.log({ count });

  return count;
};

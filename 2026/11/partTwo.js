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

class Ranges {
  constructor() {
    this.ranges = [];
  }

  addValue(value) {
    for (let i = 0; i < this.ranges.length; ++i) {
      const { left, right } = this.ranges[i];

      if (left <= value && value <= right) { // already in range
        return;
      }

      if (left - 1 === value) { 
        this.ranges[i].left = value;
        return;
      }

      if (right + 1 === value) { 
        this.ranges[i].right = value;
        return;
      }

      this.ranges.push({left: value, right: value});
      return;
    }
  }

  addRange(leftNew, rightNew) {
    for (let i = 0; i < this.ranges.length; ++i) {
      const { left, right } = this.ranges[i];

      if ((left <= leftNew && leftNew <= right)) { // left is inside
        this.ranges[i].right = Math.max(right, rightNew); 
        return;
      }

      if ((left <= rightNew && rightNew <= right)) { // right is inside
        this.ranges[i].left = Math.max(left, leftNew); 
        return;
      }

      if (left - 1 === rightNew) { // new one is one left and touches
        this.ranges[i].left = leftNew;
        return 
      }

      if (right - 1 === leftNew) { // new one is on right and touches
        this.ranges[i].right = rightNew;
        return
      }

      this.ranges.push({ left: leftNew, right: rightNew });
      return;
    }
  }
}

export const partTwo = (input) => {
  const lines = input
    .trim()
    .split(/\r?\n/)

  const n = lines.length;
  const commands = parseLines(lines);
  // console.log("commands after", commands);

  let count = 0;

  let currentRanges = new Ranges();
  let nextRanges = new Ranges();
  nextRanges.addValue(2026);

  // while (accsToFollow.length > 0) {
  for (let i = n - 1; i >= 0; --i) {
    currentRanges = nextRanges;
    nextRanges = new Ranges();

    const { inverse, conditionalFunction } = commands[i];

    for (const acc of currentRanges) {

      const a2 = acc;
      const b1a1 = inverse(a2);
      const b2a1 = a2;

      if (conditionalFunction()) { // no condition
        nextRanges.addValue(b1a1)
      } else { // is a condition

        if (conditionalFunction(b1a1)) {
          nextRanges.addValue(b1a1)
        } 

        if (!conditionalFunction(b2a1)) {
          nextRanges.addValue(b2a1)
        }
      }
    }
  }

    console.log({ count });

  return count;
};

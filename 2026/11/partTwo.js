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
    let X = undefined

    if (op === "-") {
      inverse = (acc) => (A - acc);
      X = A;
    } else if (op === "+") {
      inverse = (acc) => (acc - B);
      X = B;
    }

    return {
      inverse,
      conditionalFunction,
      splitPoints: (conditionalOp === undefined) ? [] : [
        conditionalB,
        X - conditionalB,
        conditionalB - X,
      ]
    }
  });

  return commandLines;
}

const times = {};

class Ranges {
  constructor(ranges) {
    this.ranges = ranges ?? [];
  }

  totalSpanning() {
    const name = "totalSpanning"
    const s = performance.now()
    let total = 0;
    for (let i = 0; i < this.ranges.length; ++i) {
      const { left, right } = this.ranges[i];
      total += (right - left + 1);
    }

    const e = performance.now()
    times[this.name] = (times[this.name] ?? 0) + 1;

    return total;
  }

  addValue(value) {
    const name = "addValue";
    // console.log('adding', value)
    const s = performance.now()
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
    }

    const e = performance.now()
    times[name] = (times[name] ?? 0) + (e - s);

    this.ranges.push({ left: value, right: value });
  }

  addRange(leftNew, rightNew) {
    const name = "addRange";
    const s = performance.now()
    // console.log("adding new range", leftNew, rightNew, "into", this.ranges)
    for (let i = 0; i < this.ranges.length; ++i) {
      const { left, right } = this.ranges[i];

      if ((left <= leftNew && leftNew <= right)) { // left is inside
        this.ranges[i].right = Math.max(right, rightNew);
        return;
      }

      if ((left <= rightNew && rightNew <= right)) { // right is inside
        this.ranges[i].left = Math.min(left, leftNew);
        return;
      }

      if (left - 1 === rightNew) { // new one is one left and touches
        this.ranges[i].left = leftNew;
        return
      }

      if (right + 1 === leftNew) { // new one is on right and touches
        this.ranges[i].right = rightNew;
        return
      }
    }

    this.ranges.push({ left: leftNew, right: rightNew });

    const e = performance.now()
    times[name] = (times[name] ?? 0) + (e - s);
    return;
  }

  toString() {
    return this.ranges.toString()
  }

  uniformlyTransformRange(i, transform) {
    const name = "uniformlyTransformRange";
    const s = performance.now()

    const { left, right } = this.ranges[i];
    const A = transform(left);
    const B = transform(right);

    // this.addRange(Math.min(A, B), Math.max(A, B));

    // console.log('transformed',
    //   { left, right },
    //   {
    //     left: Math.min(A, B),
    //     right: Math.max(A, B),
    //   }
    // )

    const e = performance.now()
    times[name] = (times[name] ?? 0) + (e - s);

    return [Math.min(A, B), Math.max(A, B)]
  }

  clone() {
    const name = "clone";

    const s = performance.now()
    const cloned = [...this.ranges]
    const e = performance.now()

    times[name] = (times[name] ?? 0) + (e - s);

    return cloned
  }

  splitOnSplitPoints(splitPoints) {
    const name = "splitOnSplitPoints"
    // console.log("Splitting on", splitPoints)
    // console.log(this.ranges)
    const s = performance.now()
    for (const splitPoint of splitPoints) {
      for (let i = 0; i < this.ranges.length; ++i) {
        const { left, right } = this.ranges[i];
        if (left === right) continue; // if singleton splits don't make sense

        // console.log("testing split", left, splitPoint, right)
        if (left < splitPoint && splitPoint < right) { // range contains a split point, split on it
          // console.log("Splitting out:", [left, right], splitPoint);
          this.ranges.splice(i, 1);

          this.ranges.push({
            left, right: splitPoint - 1,
          });

          this.ranges.push({
            left: splitPoint + 1, right,
          });

          this.ranges.push({
            left: splitPoint, right: splitPoint
          });
        }

        if (left === splitPoint) {
          // console.log("making left singlton")
          this.ranges.splice(i, 1);
          this.ranges.push({
            left: splitPoint, right: splitPoint
          });
          this.ranges.push({
            left: left + 1, right: right,
          });
        }

        if (right === splitPoint) {
          // console.log("making right singlton")
          this.ranges.splice(i, 1);
          this.ranges.push({
            left: splitPoint, right: splitPoint
          });

          this.ranges.push({
            left: left, right: right - 1,
          });
        }
      }
    }
    const e = performance.now()

    times[name] = (times[name] ?? 0) + (e - s);

    // console.log("Now", this.ranges)
  }

  combine() {
    const name = "combine"
    const s = performance.now()
    const tempRanges = this.ranges.sort((a, b) => a.left - b.left);
    const before = this.totalSpanning()
    this.ranges = [tempRanges[0]];

    for (let i = 1; i < tempRanges.length; ++i) {
      const { left, right } = tempRanges[i];
      if (left <= this.ranges[this.ranges.length - 1].right + 1) {
        this.ranges[this.ranges.length - 1].right = Math.max(this.ranges[this.ranges.length - 1].right, right);
      } else {
        this.ranges.push({ left, right })
      }
    }

    const e = performance.now()

    times[name] = (times[name] ?? 0) + (e - s);
  }

  push(left, right) {
    const name = "push"

    const s = performance.now()
    this.ranges.push({
      left,
      right
    });

    const e = performance.now()
  }
}


export const partTwo = (input) => {
  const lines = input
    .trim()
    .split(/\r?\n/)

  const n = lines.length;
  const commands = parseLines(lines);
  // console.log("commands after", commands);

  let currentRanges = new Ranges();
  let nextRanges = new Ranges();
  nextRanges.addValue(2026);

  // while (accsToFollow.length > 0) {
  let lastOneSplit = false;
  for (let i = n - 1; i >= 0; --i) {
    lastOneSplit && nextRanges.combine();
    currentRanges = nextRanges;
    nextRanges = new Ranges()

    const { inverse, conditionalFunction, splitPoints } = commands[i];
    lastOneSplit = !conditionalFunction();

    // console.log("=".repeat(process.stdout.columns));
    console.log("instruction:", i);
    console.log(currentRanges.ranges.length);
    console.log(times)
    // console.log(lines[i])
    // console.log(currentRanges.ranges)
    // console.log("known split points:", splitPoints)
    !conditionalFunction() && currentRanges.splitOnSplitPoints(splitPoints);
    // console.log(currentRanges.ranges)

    for (let r = 0; r < currentRanges.ranges.length; ++r) {
      // console.log("-".repeat(process.stdout.columns));
      // console.log(currentRanges, r)
      const { left, right } = currentRanges.ranges[r];
      // console.log("so", left, right)

      if (conditionalFunction()) { // no condition
        // console.log("no condition, transforming")
        nextRanges.push(...currentRanges.uniformlyTransformRange(r, inverse))
      } else { // is a condition
        // console.log("there is a condition")

        let rangeIsSimple = false
        if (conditionalFunction(inverse(left)) && conditionalFunction(inverse(right))) {
          rangeIsSimple = true
          // console.log("condition branch 1, uniform, uniformly transforming")
          nextRanges.push(...currentRanges.uniformlyTransformRange(r, inverse))
        }

        if (!conditionalFunction(left) && !conditionalFunction(right)) {
          rangeIsSimple = true
          // console.log("condition branch 2, readding normal range")
          nextRanges.push(left, right);
        }

        // console.log(nextRanges)


        // if (!rangeIsSimple) {
        //   throw new Error("Simple approach doesn't work, you need to add middle checking")
        // }



      }
    }
  }

  const count = nextRanges.totalSpanning();

  console.log({ count });

  return count;
};

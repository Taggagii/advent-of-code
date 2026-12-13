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

    let operation = undefined;
    if (op === "-") {
      operation = (acc) => conditionalFunction(acc) ? Number(A) - acc : acc;
    } else if (op === "+") {
      operation = (acc) => conditionalFunction(acc) ? acc + Number(B) : acc;
    }

    return {
      operation,
      conditionalOp,
      conditionalB,
    };
  });

  return commandLines;
}

class Ranges {
  constructor() {
    this.ranges = [[-Infinity, Infinity, 1]];
  }

  reduce() {
    const countMapping = new Map();
    for (const [left, right, count] of this.ranges) {
      const key = `${left} ${right}`;
      if (!countMapping.has(key)) {
        countMapping.set(key, 0);
      }

      countMapping.set(key, countMapping.get(key) + count);
    }

    this.ranges = [];
    for (const mapping of countMapping) {
      const range = [...mapping[0].split(' ').map(Number), mapping[1]];
      this.ranges.push(range);
    }
  }

  countHowManyRangesContainThisValue(value) {
    let total = 0;
    for (const [left, right, count] of this.ranges) {
      if ((left <= value) && (value <= right)) {
        total += count;
      }
    }

    return total;
  }

  applyToEverythingInTheRangeList(operation) {
    const n = this.ranges.length;
    const operationMap = (array) => {
      return [...array.slice(0, 2).map(operation).sort((a, b) => a - b), array[2]]
    }

    for (let i = 0; i < n; ++i) {
      this.ranges[i] = operationMap(this.ranges[i]);
    }
  }


  applyToRangesWithinNonInclusiveRangeWithInfinity(operation, value, direction) {
    const n = this.ranges.length;
    for (let i = 0; i < n; ++i) {
      const [left, right, count] = this.ranges[i];
      const operationMap = (array) => {
        return [...array.slice(0, 2).map(operation).sort((a, b) => a - b), array[2]]
      }

      // console.log(`Considering [${left}, ${right}] compared to ${value} direction: ${direction}`);

      // if our range bisects a range, we must split at that point
      if ((left < value) && (value < right)) {
        // console.log('case 1')
        if (direction === 0) {
          this.ranges[i] = (operationMap([left, value - 1, count]));
          this.ranges.push([value, right, count]);
        } else if (direction === 1) {
          this.ranges[i] = [left, value, count];
          this.ranges.push(operationMap([value + 1, right, count]));
        }
      } else if (left === value) {
        if (direction === 1 && value < right) {
          this.ranges[i] = operationMap([value + 1, right, count]);
          this.ranges.push([value, value, count]);
        }
      } else if (right === value) {
        if (direction === 0 && value > left) {
          this.ranges[i] = operationMap([left, value - 1, count]);
          this.ranges.push([value, value, count]);
        }
      } else if ((left <= value) && (right <= value) && (direction === 0)) {
        // console.log('case 3')
        this.ranges[i] = operationMap(this.ranges[i]);
      } else if ((value <= left) && (value <= right) && (direction === 1)) {
        // console.log('case 4')
        this.ranges[i] = operationMap(this.ranges[i]);
      }
      // console.log("Applying", value, direction)
      // console.log(this.ranges)
    }
  }
}


export const partTwo = (input) => {
  const lines = input
    .trim()
    .split(/\r?\n/)

  const n = lines.length;
  const commands = parseLines(lines);

  const ranges = new Ranges();
  for (let i = 0; i < commands.length; ++i) {
    const { operation, conditionalOp, conditionalB } = commands[i]
    ranges.reduce();
    // console.log('~'.repeat(process.stdout.columns))
    // console.log(i, lines[i], ranges.ranges.length);
    // console.log(ranges)
    // console.log(conditionalOp, conditionalB)
    if (conditionalOp === undefined) { // no splitting, apply to all ranges
      ranges.applyToEverythingInTheRangeList(operation)
    } else {
      if (conditionalOp === ">") {
        ranges.applyToRangesWithinNonInclusiveRangeWithInfinity(operation, conditionalB, 1);
      } else if (conditionalOp === "<") {
        ranges.applyToRangesWithinNonInclusiveRangeWithInfinity(operation, conditionalB, 0);
      }
    }
  }

  const count = ranges.countHowManyRangesContainThisValue(2026);

  console.log({ count });

  return count;
};

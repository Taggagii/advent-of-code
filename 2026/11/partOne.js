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

    if (op === "-") {
      return (acc) => conditionalFunction(acc) ? Number(A) - acc : acc;
    } else if (op === "+") {
      return (acc) => conditionalFunction(acc) ? acc + Number(B) : acc;
    }
  });

  return commandLines;
}

export const partOne = (input) => {
  const lines = input
    .trim()
    .split(/\r?\n/)

  const commands = parseLines(lines);
  // console.log("commands after", commands);

  let acc = 2026;
  for (let i = 0; i < commands.length; ++i) {
    // console.log(lines[i]);
    // console.log('acc before: ', acc);
    const command = commands[i];

    acc = command(acc);
    // console.log('acc after: ', acc);
    // console.log();
  }

  console.log({ acc });

  return acc;
};

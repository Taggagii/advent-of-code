const parseInstructions = (instructions) => {
  const instructionPattern = new RegExp([
    "(?<location>[A-Z]+)",
    " is",
    "(?: (?<operator>(at|between)))?",
    "(?: (?<coordinateX>(?:\\+|-)?\\d+,?)+,(?<coordinateY>(?:\\+|-)?\\d+))?",
    "(?: (?<relativeToA>([A-Z]+)))?",
    "(?: (?<relative>(from|and)))?",
    "(?: (?<relativeToB>([A-Z]+)))?",
  ].join(''));

  const locations = new Map();

  for (let i = 0; i < instructions.length; ++i) {
    const instruction = instructions[i];

    const {
      location,
      operator,
      coordinateX,
      coordinateY,
      relativeToA,
      relative,
      relativeToB,
    } = instruction.match(instructionPattern).groups

    switch (operator) {
      case "at":
        locations.set(location, {
          coord: [Number(coordinateX), Number(coordinateY)],
        });
        break;
      case "between":
        locations.set(location, {
          solve: () => {
            const A = locations.get(relativeToA)?.coord;
            const B = locations.get(relativeToB)?.coord;

            if (A !== undefined && B !== undefined) {
              locations.set(location, {
                coord: [
                  Math.floor((A[0] + B[0]) / 2),
                  Math.floor((A[1] + B[1]) / 2),
                ]
              });

              return true;
            }

            return false;
          },
          needs: [relativeToA, relativeToB],
        });
        break;

      case undefined:
        const dx = (coordinateX[0] === '-' ? -1 : 1) * Number(coordinateX.slice(1))
        const dy = (coordinateY[0] === '-' ? -1 : 1) * Number(coordinateY.slice(1))

        locations.set(location, {
          solve: () => {
            const B = locations.get(relativeToB)?.coord;
            if (B !== undefined) {
              locations.set(location, {
                coord: [
                  B[0] + dx,
                  B[1] + dy
                ]
              });
              return true
            }

            return false;
          },
          needs: [relativeToB]
        });

        break;

      default:
        console.log("UNHANDLED");
        console.log(instruction);
        console.log(instruction.match(instructionPattern).groups);
        console.log('~'.repeat(process.stdout.columns));
        break;
    }
  }

  return locations;
};

export const partOne = (input) => {
  const instructions = input
    .trim()
    .split(/\r?\n/);

  const want = instructions[0];
  const solvers = parseInstructions(instructions.slice(1));
  const locations = [...solvers.keys()];
  // console.log(instructions)
  // console.log(solvers)

  let solved = 0;
  while (solvers.get(want).coord === undefined) {
    let p = solved;
    locations.forEach((location) => {
      // console.log(solvers)
      if (solvers.get(location).coord === undefined) {
        solved += solvers.get(location).solve();
      }
    });
    // if (p < solved) {
    //   console.log("we've solved:", solved)
    // }
  }

  const answer = solvers.get(want).coord.join(',');
  console.log({ answer });
  return answer;
};

const printRow = (row) => {
  return row.join(', ')
}

const printMatrix = (matrix) => {
  console.log('.'.repeat(process.stdout.columns))
  for (let i = 0; i < matrix.length; ++i) {
    console.log(printRow(matrix[i]));
  }
  console.log('.'.repeat(process.stdout.columns))
}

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

  const idMapping = new Map();
  const encoders = Array.from(instructions, (instruction, index) => {
    const {
      location,
      operator,
      coordinateX,
      coordinateY,
      relativeToA,
      relativeToB,
    } = instruction.match(instructionPattern).groups

    !idMapping.has(location) && idMapping.set(location, idMapping.size);
    !idMapping.has(relativeToA) && (relativeToA && idMapping.set(relativeToA, idMapping.size));
    !idMapping.has(relativeToB) && (relativeToB && idMapping.set(relativeToB, idMapping.size));

    return (n) => {
      const xRow = Array.from({ length: n }, () => 0);
      const yRow = Array.from({ length: n }, () => 0);

      switch (operator) {
        case "at": // assignment
          xRow[n - 1] = Number(coordinateX);
          yRow[n - 1] = Number(coordinateY);

          xRow[idMapping.get(location)] = 1;
          yRow[idMapping.get(location)] = 1;

          break;

        case "between":
          xRow[idMapping.get(location)] = 2;
          xRow[idMapping.get(relativeToA)] = -1;
          xRow[idMapping.get(relativeToB)] = -1;

          yRow[idMapping.get(location)] = 2;
          yRow[idMapping.get(relativeToA)] = -1;
          yRow[idMapping.get(relativeToB)] = -1;

          break;

        case undefined: // relative
          const dx = (coordinateX[0] === '-' ? -1 : 1) * Number(coordinateX.slice(1))
          const dy = (coordinateY[0] === '-' ? -1 : 1) * Number(coordinateY.slice(1))

          xRow[idMapping.get(location)] = 1;
          xRow[idMapping.get(relativeToB)] = -1;
          xRow[n - 1] = dx;

          yRow[idMapping.get(location)] = 1;
          yRow[idMapping.get(relativeToB)] = -1;
          yRow[n - 1] = dy;

          break;

        default:
          console.log("UNHANDLED");
          console.log(instruction);
          console.log(instruction.match(instructionPattern).groups);
          console.log('~'.repeat(process.stdout.columns));
          break;
      }

      // console.log(instruction);
      // console.log(relativeToA, relativeToB)
      // console.log(xRow);
      // console.log(yRow);

      return [
        xRow,
        yRow
      ];
    }
  });

  const n = idMapping.size + 1;
  const combinedMatrix = Array.from(encoders, (encoder) => {
    return encoder(n);
  })

  const xMatrix = Array.from(combinedMatrix, (value) => value[0])
  const yMatrix = Array.from(combinedMatrix, (value) => value[1])

  return [xMatrix, yMatrix, idMapping];
}

const gaussianElimination = (matrix) => {
  const LOG = false;

  LOG && console.log('~'.repeat(process.stdout.columns))
  const r = matrix.length;
  const c = matrix[0].length;

  let pivotRow = 0;
  for (let column = 0; column < c - 1; ++column) {
    if (pivotRow === r) break;
    LOG && console.log(pivotRow, column)
    LOG && printMatrix(matrix)
    let found = false;
    for (let row = pivotRow; row < r; ++row) {
      if (matrix[row][column] !== 0) {
        found = true;
        const temp = matrix[pivotRow];
        matrix[pivotRow] = matrix[row];
        matrix[row] = temp;
        break;
      }
    }

    if (found) {
      LOG && printMatrix(matrix)
      for (let belowRow = pivotRow + 1; belowRow < r; ++belowRow) {
        const coeff = (matrix[belowRow][column] / matrix[pivotRow][column]);

        if (coeff !== 0) {
          LOG && console.log('substracting ', coeff, "times", printRow(matrix[pivotRow]), 'from', printRow(matrix[belowRow]))
          LOG && console.log("before:", printRow(matrix[belowRow]))
          for (let i = 0; i < c; ++i) {
            matrix[belowRow][i] -= coeff * matrix[pivotRow][i];
          }
          LOG && console.log("after:  ", printRow(matrix[belowRow]))
        }
      }
      LOG && printMatrix(matrix)
      pivotRow += 1;
    } else {
      LOG && console.log("nothing happened")
    }
  }

  LOG && console.log('='.repeat(process.stdout.columns))
  pivotRow = r - 1;

  for (let column = c - 2; column >= 0; --column) {
    if (pivotRow === -1) break;
    if (matrix[pivotRow][column] === 0) {
      continue;
    }
    LOG && console.log(pivotRow, column)
    LOG && printMatrix(matrix)
    for (let aboveRow = pivotRow - 1; aboveRow >= 0; --aboveRow) {
      const coeff = (matrix[aboveRow][column] / matrix[pivotRow][column]);

      if (coeff !== 0) {
        LOG && console.log('substracting ', coeff, "times", printRow(matrix[pivotRow]), 'from', printRow(matrix[aboveRow]))
        LOG && console.log("before:", printRow(matrix[aboveRow]))
        for (let i = 0; i < c; ++i) {
          matrix[aboveRow][i] -= coeff * matrix[pivotRow][i];
        }
        LOG && console.log("after: ", printRow(matrix[aboveRow]))
      }
    }
    LOG && printMatrix(matrix)
    pivotRow -= 1;

  }

  let first = 0
  for (let row = 0; row < r; ++row) {
    while (matrix[row][first] === 0) {
      first += 1;
    }
    const firstValue = matrix[row][first]
    for (let i = 0; i < c; ++i) {
      matrix[row][i] /= firstValue;
    }
  }

  LOG && printMatrix(matrix)


  LOG && console.log('~'.repeat(process.stdout.columns))
};

const matrixSolution = (id, solvedMatrix, idMapping) => { 
  const columnValue = idMapping.get(id);
  for (let row = 0; row < solvedMatrix.length; ++row) {
    if (solvedMatrix[row][columnValue] !== 0) {
      const indexMappings = {}
      for (let i = 0; i < solvedMatrix[row].length - 1; ++i) {
        if (solvedMatrix[row][i] !== 0) {
          indexMappings[i] = solvedMatrix[row][i]
        }
      }
      if (indexMappings.size > 1) {
        console.log("Free variables:")
        console.log(indexMappings)
      }
      return solvedMatrix[row][solvedMatrix[0].length - 1];
    }
  }
}



export const partTwo = (input) => {
  const instructions = input
    .trim()
    .split(/\r?\n/);

  const want = instructions[0];
  const [xMatrix, yMatrix, idMapping] = parseInstructions(instructions.slice(1));
  // console.log(idMapping)
  // printMatrix(xMatrix)
  // printMatrix(yMatrix)


  gaussianElimination(xMatrix);
  gaussianElimination(yMatrix);
  // console.log()
  // printMatrix(xMatrix)
  // printMatrix(yMatrix)

  const solution = [
    matrixSolution(want, xMatrix, idMapping),
    matrixSolution(want, yMatrix, idMapping)
  ];

  console.log({ solution });
  return solution.join(',')
};

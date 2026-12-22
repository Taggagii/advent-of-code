
/*
Three states:
  - true -> connects
  - false -> doesn't connect
  - undefined -> we don't know yet
*/
const typeToData = {
  "|": { up: true, down: true, base: 2 },
  "-": { left: true, right: true, base: 3 },
  "F": { right: true, down: true, base: 5 },
  "7": { left: true, down: true, base: 7 },
  "J": { up: true, left: true, base: 13 },
  "L": { up: true, right: true, base: 11 },
  "#": {},
  ".": { solved: false, up: undefined, down: undefined, right: undefined, left: undefined },
  "": {},
};

const objectFromType = (type) => {
  const object = {
    right: false,
    left: false,
    up: false,
    down: false,
    solved: true,
    ...typeToData[type],
  };

  return object
}

const parseGrid = (input) => {
  const values = input
    .trim()
    .split(/\r?\n/)
    .map((row) => {
      return row.split('').map((type) => {
        return objectFromType(type);
      })
    })

  return values;
};

const hash = (x, y, m) => (x + (y * m));
const sidesAndOpposites = [
  ['right', 'left', 1, 0],
  ['left', 'right', -1, 0],
  ['up', 'down', 0, -1],
  ['down', 'up', 0, 1],
];

const checkIfGridIsComplete = (grid) => {
  // for now just check if every element has every side
  const n = grid.length;
  const m = grid[0].length;

  for (let y = 0; y < n; ++y) {
    for (let x = 0; x < m; ++x) {
      const { up, down, left, right } = grid.lookup(x, y);
      if ([up, down, left, right].includes(undefined)) {
        return false;
      }
    }
  }

  return true;
};

const checkIfHamiltonianPath = (grid, requiredNodesToTouch, start = [0, 0], seen = new Set()) => {
  const m = grid[0].length;
  let position = start;
  let directionToIgnore = 'up';
  let length = 0;

  while (true) {
    const [x, y] = position;
    const key = hash(x, y, m);
    if (seen.has(key)) {
      return undefined;
    }
    seen.add(key);
    ++length;
    const node = grid.lookup(x, y);
    if (node === undefined) {
      return false;
    }

    for (let s = 0; s < sidesAndOpposites.length; ++s) {
      const [side, opposite, dx, dy] = sidesAndOpposites[s];
      if (side !== directionToIgnore && node[side]) {
        const [nx, ny] = [x + dx, y + dy];
        if (nx < 0 || nx >= m || ny < 0 || ny >= grid.length ||
            grid.lookup(nx, ny)[opposite] !== true) {
          return undefined;
        }

        position = [nx, ny];
        directionToIgnore = opposite;
        break;
      }
    }

    if (position[0] === x && position[1] === y) {
      return undefined;
    }
    if (position[0] === start[0] && position[1] === start[1]) {
      return length === requiredNodesToTouch;
    }
  }
}


const addImpliedConnections = (grid, start) => {
  const stack = [];
  if (start === undefined) {
    for (let y = grid.length; y >= -1; --y) {
      for (let x = grid[0].length; x >= -1; --x) {
        stack.push([x, y]);
      }
    }
  } else {
    stack.push(start);
  }

  while (stack.length > 0) {
    const [x, y] = stack.pop();
    const node = grid.lookup(x, y);

    const knownSides = [0, 0];
    for (let s = 0; s < sidesAndOpposites.length; ++s) {
      const [side, opposite, dx, dy] = sidesAndOpposites[s];
      const [nx, ny] = [x + dx, y + dy];

      if (node === undefined) {
        if (grid.update(nx, ny, opposite, false)) {
          stack.push([nx, ny]);
        }
      } else if (node[side] !== undefined) {
        const neighbor = grid.lookup(nx, ny);
        if (neighbor !== undefined && neighbor[opposite] !== undefined && neighbor[opposite] !== node[side]) {
          return false;
        }
        knownSides[Number(node[side])]++;
        if (grid.update(nx, ny, opposite, node[side])) {
          stack.push([nx, ny]);
        }
      }
    }

    if (
      knownSides[1] > 2 || // more than 2 trues
      knownSides[0] === 3 // exactly 3 falses is impossible (handles ignoring obstructions)
    ) {
      return false;
    }

    let updatedUndefinedSidesTo = undefined;
    if (knownSides[0] === 2) {
      updatedUndefinedSidesTo = true;
    } else if (knownSides[1] === 2) {
      updatedUndefinedSidesTo = false;
    }

    if (knownSides[0] === 2 && knownSides[1] === 2) {
      updatedUndefinedSidesTo = undefined;
    }

    if (updatedUndefinedSidesTo !== undefined) {
      sidesAndOpposites.forEach((info) => {
        const side = info[0];
        if (node[side] === undefined) {
          grid.update(x, y, side, updatedUndefinedSidesTo);
        }
      });
      stack.push([x, y]);
    }
  }

  return true;
};

const solveWithGuessing = (grid) => {
  /* 
  - constraints: 
    - 2 known connections
    - exactly 2 can be true
    - exactly 2 can be false
  - End early if any of these constraints ends up false
  - Do as much as you can without guessing
  */
  const n = grid.length;
  const m = grid[0].length;
  let requiredNodesToTouch = n * m;
  for (let y = 0; y < n; ++y) {
    for (let x = 0; x < m; ++x) {
      const { up, down, left, right } = grid[y][x];
      if (up === false && down === false && left === false && right === false) {
        --requiredNodesToTouch;
      }
    }
  }

  const findGuess = () => {
    for (let y = 0; y < n; ++y) {
      for (let x = 0; x < m; ++x) {
        const node = grid.lookup(x, y);
        for (let s = 0; s < sidesAndOpposites.length; ++s) {
          const side = sidesAndOpposites[s][0];
          if (node[side] === undefined) {
            return [x, y, side];
          }
        }
      }
    }
    return false;
  };

  const guesses = [];
  let start;
  let checkpoint = 0;
  while (true) {
    let valid = addImpliedConnections(grid, start);
    // A new short loop must contain a connection added since the checkpoint.
    const seen = new Set();
    for (let i = checkpoint; valid && i < grid.journal.length; ++i) {
      const [x, y, side] = grid.journal[i];
      if (grid.lookup(x, y)[side] === true) {
        valid = checkIfHamiltonianPath(grid, requiredNodesToTouch, [x, y], seen) !== false;
      }
    }

    if (valid) {
      const guess = findGuess();
      if (guess) {
        checkpoint = grid.getCheckpoint();
        guesses.push([checkpoint, guess]);
        const [x, y, side] = guess;
        grid.update(x, y, side, false);
        start = [x, y];
        continue;
      }
      if (checkIfGridIsComplete(grid) && checkIfHamiltonianPath(grid, requiredNodesToTouch)) {
        return;
      }
    }
    if (guesses.length === 0) {
      throw new Error("No loop covers the grid");
    }

    const [previous, next] = guesses.pop();
    const [x, y, side] = next;

    checkpoint = previous;
    grid.resetTo(checkpoint);
    grid.update(x, y, side, true);
    start = [x, y];
  }
}

const cost = (x, y, character) => {
  const { base } = typeToData[character];
  if (base === undefined) {
    return 0;
  }

  const output = (1 + y + 1000 * x) * base;

  return output
}

export const partTwo = (input) => {
  let grid = parseGrid(input);
  grid.changes = new Map();
  grid.journal = [];

  grid.lookup = (x, y) => {
    const node = grid[y]?.[x];
    if (node === undefined) {
      return undefined;
    }
    const m = grid[0].length;
    const key = hash(x, y, m);
    if (grid.changes.has(key)) {
      return grid.changes.get(key);
    }
    return { ...node };
  };

  grid.getCheckpoint = () => grid.journal.length;
  grid.resetTo = (index) => {
    while (grid.journal.length > index) {
      const m = grid[0].length;
      const [x, y, side, value] = grid.journal.pop()
      const key = hash(x, y, m);
      const current = grid.lookup(x, y)

      current[side] = value;
      grid.changes.set(key, current);
    }
  };


  grid.lookupCharacter = (x, y) => {
    const { up, down, left, right } = grid.lookup(x, y);
    if ([up, down, left, right].includes(undefined)) return '.'
    if (up && down) return '|';
    if (left && right) return '-';
    if (right && down) return 'F';
    if (left && down) return '7';
    if (up && left) return 'J';
    if (up && right) return 'L';
    return '#';
  }

  grid.toString = () => {
    return grid
      .map((row, y) => {
        return row
          .map((_, x) => {
            return grid.lookupCharacter(x, y);
          })
          .join('')
      })
      .join('\n');
  }

  grid.update = (x, y, side, value) => {
    if (grid?.[y]?.[x] === undefined) return;

    const m = grid[0].length;
    const key = hash(x, y, m);
    let current = grid.lookup(x, y);
    if (current[side] === value) {
      return false; // didn't actually update anything
    }
    grid.journal.push([x, y, side, current[side]]); // key, side, old

    current[side] = value;
    grid.changes.set(key, current);
    return true;
  };

  console.log(grid.toString())
  solveWithGuessing(grid);
  console.log(grid.toString())

  const n = grid.length;
  const m = grid[0].length;

  let totalCost = 0;
  for (let y = 0; y < n; ++y) {
    for (let x = 0; x < m; ++x) {
      totalCost += cost(x, y, grid.lookupCharacter(x, y));
    }
  }

  return totalCost;
};


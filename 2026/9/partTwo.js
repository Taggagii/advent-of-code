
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

const checkIfHamiltonianPath = (grid) => {
  const n = grid.length;
  const m = grid[0].length;
  let position = [0, 0];
  let directionToIgnore = 'up';

  const visited = new Set();
  let requiredNodesToTouch = n * m;
  for (let y = 0; y < n; ++y) {
    for (let x = 0; x < m; ++x) {
      const { up, down, left, right } = grid[y][x];
      if (
        up === false &&
        down === false &&
        left === false &&
        right === false
      ) {
        requiredNodesToTouch--;
      }
    }
  }


  while (true) {
    const [x, y] = position;
    const node = grid.lookup(x, y);
    if (node === undefined) {
      return false;
    }

    for (let s = 0; s < sidesAndOpposites.length; ++s) {
      const [side, opposite, dx, dy] = sidesAndOpposites[s];
      if (side !== directionToIgnore && node[side]) {
        const [nx, ny] = [x + dx, y + dy];
        const newKey = hash(nx, ny, m);

        if (visited.has(newKey)) {
          return false;
        }

        visited.add(newKey);
        position = [nx, ny];
        directionToIgnore = opposite;
        break;
      }
    }

    if (position[0] === 0 && position[1] === 0) {
      return (visited.size === requiredNodesToTouch);
    }
  }
}


const addImpliedConnections = (grid) => {
  const n = grid.length;
  const m = grid[0].length;

  let updated = false;
  do {
    updated = false;
    for (let y = -1; y < n + 1; ++y) {
      for (let x = -1; x < m + 1; ++x) {
        const node = grid.lookup(x, y);

        const knownSides = [0, 0]
        for (let s = 0; s < sidesAndOpposites.length; ++s) {
          const [side, opposite, dx, dy] = sidesAndOpposites[s];
          const [nx, ny] = [x + dx, y + dy];

          if (node === undefined) {
            updated |= grid.update(nx, ny, opposite, false); // updates elements touching walls
          } else if (node[side] !== undefined) {
            knownSides[Number(node[side])]++;
            updated |= grid.update(nx, ny, opposite, node[side]);
          }
        }

        if (
          knownSides[1] > 2 || // more than 2 trues
          knownSides[0] === 3 // exactly 3 falses is impossible (handles ignoring obstructions)
        ) { // constraints aren't satisfied
          return false;
        }

        let updatedUndefinedSidesTo = undefined;
        if (knownSides[0] === 2) { // 2 falses are known
          updatedUndefinedSidesTo = true;
        } else if (knownSides[1] === 2) { // 2 trues are known
          updatedUndefinedSidesTo = false;
        }

        if (knownSides[0] === 2 && knownSides[1] === 2) updatedUndefinedSidesTo = undefined;

        if (updatedUndefinedSidesTo !== undefined) {
          sidesAndOpposites.forEach((info) => {
            const side = info[0];
            if (node[side] === undefined) {
              grid.update(x, y, side, updatedUndefinedSidesTo)
            }
          });
        }
      }
    }
  } while (updated);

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
  const encodeGuess = (x, y, side, value) => `${x} ${y} ${side} ${value}`;
  const failedGuesses = new Set();

  const findGuess = () => {
    for (let y = 0; y < n; ++y) {
      for (let x = 0; x < m; ++x) {
        const node = grid.lookup(x, y);
        for (let s = 0; s < sidesAndOpposites.length; ++s) {
          const side = sidesAndOpposites[s][0];
          if (node[side] === undefined && !failedGuesses.has(encodeGuess(x, y, side, false))) {
            return [x, y, side];
          }
        }
      }
    }
    return false;
  }

  const guesses = []

  while (true) {
    const valid = addImpliedConnections(grid);
    if (checkIfGridIsComplete(grid)) {
      if (checkIfHamiltonianPath(grid)) {
        break;
      }
    }

    if (!valid || !findGuess()) {
      while (guesses.length > 0) {
        const [checkpoint, gx, gy, gSide, gValue] = guesses.pop();
        if (gValue) { // already tried both
          continue;
        }

        failedGuesses.add(encodeGuess(gx, gy, gSide, gValue));
        grid.resetTo(checkpoint);
        if (findGuess()) {
          guesses.push([checkpoint, gx, gy, gSide, true]);
          break;
        }
      }
    } else {
      const guess = findGuess();
      if (!guess) {
        console.log()
        console.log(grid.toString())
        throw new Error("There is no guess to fill in valid setup")
      }
      const checkpoint = grid.getCheckpoint();
      const [gx, gy, gSide] = guess;
      guesses.push([checkpoint, gx, gy, gSide, false]);
    }

    if (guesses.length === 0) { // todo: maybe can combine this with above
      const guess = findGuess();
      if (!guess) {
        console.log()
        console.log(grid.toString())
        throw new Error("There is no guess to fill in guesses empty")
      }
      const [gx, gy, gSide] = guess;
      guesses.push([-1, gx, gy, gSide, false]);
    }

    const [checkpoint, gx, gy, gSide, guessedValue] = guesses.at(-1);
    grid.resetTo(checkpoint);
    grid.update(gx, gy, gSide, guessedValue);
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
    const m = grid[0].length;
    const key = hash(x, y, m);
    if (grid.changes.has(key)) {
      return grid.changes.get(key);
    }
    const node = grid?.[y]?.[x];
    if (node === undefined) {
      return node;
    }
    return { ...node };
  };

  grid.getCheckpoint = () => grid.journal.length;
  grid.resetTo = (index) => {
    if (index === -1) {
      grid.changes = new Map();
      grid.journal = [];
      return;
    }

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
    grid.journal.push([x, y, side, current[side]]); // key, side, old
    if (current[side] === value) {
      return false; // didn't actually update anything
    }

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


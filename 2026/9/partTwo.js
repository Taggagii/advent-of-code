const LOG = false;
const line = (character) => {
  console.log(character.repeat(process.stdout.columns))
}

const typeToData = {
  "|": {up: true, down: true, base: 2},
  "-": {left: true, right: true, base: 3},
  "F": {right: true, down: true, base: 5},
  "7": {left: true, down: true, base: 7},
  "J": {up: true, left: true, base: 13},
  "L": {up: true, right: true, base: 11},
  "#": {obstruction: true},
  ".": {visited: false, up: undefined, down: undefined, right: undefined, left: undefined},
  "": {},
};

const objectFromType = (type) => {
  const object = {
    right: false,
    left: false,
    up: false,
    down: false,
    visited: true,
    obstruction: false,
    ...typeToData[type],
  };

  return object
}

const directionToDiff = {
  right: [1, 0, "left"],
  left: [-1, 0, "right"],
  up: [0, -1, "down"],
  down: [0, 1, "up"],
};

const parseGrid = (input) => {
  const values = input
    .trim()
    .split(/\r?\n/)
    .map((row) => {
      return row.split('').map((type) => {
        // LOG && console.log(type, typeToData[type])
        return objectFromType(type);
      })
    })

  // values.forEach((row) => {
  //   LOG && console.log(row)
  // })


  return values;

};

const symbolFromData = (data) => {
  const {up, down, left, right, obstruction, visited} = data;

  if (obstruction) {
    return '#';
  }

  if (!visited) {
    return '.';
  }

  if (up) {
    if (left) {
      return "J";
    } else if (right) {
      return "L";
    } else if (down) { 
      return "|";
    }
  }

  if (down) {
    if (left) {
      return "7";
    } else if (right) {
      return "F";
    }
  }

  if (left && right) {
    return '-';
  }

  // LOG && console.log(data)
  // throw new Error("shit")
  return ' ';
}

const gridToString = (grid) => {
  return grid.map((row) => {
    return row.map((data) => symbolFromData(data)).join('')
  }).join('\n')
}

const isNewObstruction = (data) => {
  return data.visited && Object.keys(directionToDiff).reduce((falses, direction) => falses + Number(data[direction] === false), 0) > 2;
}

const countTruesFalses = (data) => {
  let trues = 0;
  let falses = 0;
  Object.keys(directionToDiff).forEach((direction) => {
    if (data[direction] === true) {
      trues += 1;
    }

    if (data[direction] === false) {
      falses += 1;
    }
  });

  return [trues, falses];
}

const cost = (x, y, grid) => {
  const { base } = typeToData[symbolFromData(grid[y][x])];
  if (base === undefined) {
    return 0;
  }

  const output = (1 + y + 1000 * x) * base;

  return output
}

const unhashCoord = (key, m) => {
  return [key % m, Math.floor(key / m)]
}

const applyPatches = (grid, patches) => {
  const m = grid[0].length;

  patches.forEach((cell, key) => {
    const [x, y] = unhashCoord(key, m);
    grid[y][x] = cell;
  });

  return grid;
}

const easySolveGrid = (grid, patches) => {
  const n = grid.length;
  const m = grid[0].length;
  const newPatches = new Map(patches);

  const hashCoord = (x, y) => {
    return x + y * m
  }

  const get = (x, y, patches) => {
    const key = hashCoord(x, y);
    if (patches.has(key)) {
      return patches.get(key)
    }

    return grid?.[y]?.[x];
  }

  while (true) {
    let discovered = false
    for (let y = 0; y < n; ++y) {
      for (let x = 0; x < m; ++x) {
        if (get(x, y, newPatches).visited) {
          continue;
        }

        const cell = { ...get(x, y, newPatches) };

        Object.keys(directionToDiff).forEach((direction) => {
          const [dx, dy, opposite] = directionToDiff[direction];
          const [ox, oy] = [x + dx, y + dy];
          if (get(ox, oy, newPatches)?.visited === false) {
            return;
          }

          if (ox < 0 || ox >= m || oy < 0 || oy >= n || get(ox, oy, newPatches).obstruction) {
            cell[direction] = false;
          } else {
            cell[direction] = get(ox, oy, newPatches)[opposite];
          }
        });

        const counts = countTruesFalses(cell)

        if (counts.includes(2)) {
          Object.keys(directionToDiff).forEach((direction) => {
            if (cell[direction] === undefined) {
              cell[direction] = (counts.findIndex((e) => e === 2) === 1);
            }
          })

          discovered = true;
          cell.visited = true;
        }

        newPatches.set(hashCoord(x, y), cell);
      }
    }

    if (!discovered) {
      break;
    }
  }

  return newPatches;
}


const solveFromPath = (grid) => {

  const LOGPATH = true;
  // the top left corner has to be solveable (unless it's obstructed which it's not for me) so i'll start there
  const start = [0, 0];
  const n = grid.length;
  const m = grid[0].length;
  // const gridsWeveSeen = new Set();


  let countHash = 0;
  for (let ay = 0; ay < n; ay++) {
    for (let ax = 0; ax < m; ++ax) {
      if (grid[ay][ax].obstruction) {
        countHash += 1
      }
    }
  }


  // we can then follow the path, and do backtracking
  const stack = [
    {
      patches: new Map(),
      length: 0,
      currentLocation: start,
      directionWeCameFrom: null,
    },
  ];

  const hashCoord = (x, y) => {
    return x + y * m
  }

  const get = (x, y, patches) => {
    const key = hashCoord(x, y);
    if (patches.has(key)) {
      return patches.get(key)
    }

    return grid?.[y]?.[x];
  }

  const startTime = performance.now()
  // let resetTime = 0;
  // let patchTime = 0;
  let timeCycle = performance.now();
  while (stack.length > 0) {
    const { patches, length, currentLocation, directionWeCameFrom } = stack.pop();
    // const totalTime = (performance.now() - startTime)
    // const timeSinceLog = (performance.now() - timeCycle);
    // if (timeSinceLog > 1000) {  
    //   console.log(`${Math.round((timeGetting / totalTime) * 100)}% of time on getting item`);
    //   timeCycle = performance.now();
    // }

    const [x, y] = currentLocation;

    if (x === start[0] && y === start[1] && length !== 0) {
      if (length === (n * m - countHash)) {
        LOGPATH && console.log("Found solution")

        return patches
      }

      continue;
    }

    let badGrid = false;
    const directions = Object.keys(directionToDiff);
    for (let d = 0; d < directions.length; ++d) {
      const direction = directions[d];
      if (direction === directionWeCameFrom) { 
        continue;
      }

      if (get(x, y, patches)[direction]) { // can move in this direction
        const [dx, dy, directionOpposite] = directionToDiff[direction];
        const [ox, oy] = [x + dx, y + dy];

        if (!get(ox, oy, patches) || get(ox, oy, patches)[directionOpposite] === false) { // if out of grid or explictly not allowed then bad grid
          badGrid = true;
          break;
        }

        if (!get(ox, oy, patches).visited) { // if not hard set
          for (let od = 0; od < directions.length; ++od) {
            const direction2 = directions[od];
            if (direction2 !== directionOpposite) {
              const [dx2, dy2, opposite2] = directionToDiff[direction2];
              const [ox2, oy2] = [ox + dx2, oy + dy2];

              if ((get(ox2, oy2, patches) && (get(ox2, oy2, patches)[opposite2] === true || get(ox2, oy2, patches)[opposite2] === undefined))) {

                const newPatches = new Map(patches);
                newPatches.set(hashCoord(ox, oy), {
                  ...objectFromType(""),
                  visited: true,
                  [direction2]: true,
                  [directionOpposite]: true,
                });

                stack.push({
                  patches: easySolveGrid(grid, newPatches),
                  length: length + 1,
                  currentLocation: [ox, oy],
                  directionWeCameFrom: directionOpposite,
                })
              } 
            }
          }
          continue;
        } else { 
          stack.push({
            patches,
            length: length + 1,
            currentLocation: [ox, oy],
            directionWeCameFrom: directionOpposite,
          });
        }

        break;
      }
    }

    if (badGrid) {
      continue;
    }
  }

  return grid; // todo : update this
} 

export const partTwo = (input) => {
  let grid = parseGrid(input);
  console.log(input)

  const patches = easySolveGrid(grid, new Map());
  grid = applyPatches(grid, patches);

  console.log("tesitng tghing")
  // console.log(gridToString(grid))
  const n = grid.length;
  const m = grid[0].length;
  // for (let y = 0; y < n; ++y) {
  //   for (let x = 0; x < m; ++x) {
  //     grid[y][x] = objectFromType(symbolFromData(grid[y][x]));
  //   }
  // }
  //

  console.log(gridToString(grid))

  console.log("tesitng tghing")
  const pathSolvedPatches = solveFromPath(grid);
  applyPatches(grid, pathSolvedPatches)


  console.log(gridToString(grid))

  let totalCost = 0;
  for (let y = 0; y < n; ++y) {
    for (let x = 0; x < m; ++x) {
      totalCost += cost(x, y, grid);
    }
  }

  console.log({ totalCost });

  return totalCost;
};


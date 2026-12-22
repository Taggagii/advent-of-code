const LOG = false;
const typeToData = {
  "|": {up: true, down: true, base: 2},
  "-": {left: true, right: true, base: 3},
  "F": {right: true, down: true, base: 5},
  "7": {left: true, down: true, base: 7},
  "J": {up: true, left: true, base: 13},
  "L": {up: true, right: true, base: 11},
  "#": {obstruction: true},
  ".": {visited: false, up: undefined, down: undefined, right: undefined, left: undefined},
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
  const {up, down, left, right, obstruction, visited} = data

  if (obstruction) {
    return '#';
  }

  if (!visited) {
    return '.'
  }

  if (up) {
    if (left) {
      return "J"
    } else if (right) {
      return "L"
    } else if (down) { 
      return "|";
    }
  }

  if (down) {
    if (left) {
      return "7"
    } else if (right) {
      return "F"
    }
  }

  if (left && right) {
    return '-';
  }

  // LOG && console.log(data)
  throw new Error("shit")
  // return ' '
}

const gridToString = (grid) => {
  return grid.map((row) => {
    return row.map((data) => symbolFromData(data)).join(' ')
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

export const cost = (x, y, grid) => {
  const { base } = typeToData[symbolFromData(grid[y][x])];
  if (base === undefined) {
    return 0;
  }

  const output = (1 + y + 1000 * x) * base;

  return output
}

export const partOne = (input) => {
  const grid = parseGrid(input);
  console.log(input)

  const n = grid.length;
  const m = grid[0].length;

  while (true) {
    let discovered = false
    LOG && console.log("s".repeat(process.stdout.columns));
    for (let y = 0; y < n; ++y) {
      for (let x = 0; x < m; ++x) {
        if (grid[y][x].visited) {
          continue;
        }
        LOG && console.log()
        const before = {...grid[y][x]}

        Object.keys(directionToDiff).forEach((direction) => {
          const [dx, dy, opposite] = directionToDiff[direction];
          const [ox, oy] = [x + dx, y + dy];
          if (grid?.[oy]?.[ox]?.visited === false) {
            LOG && console.log(x, y, `is unknown in direction: ${direction}`)
            return;
          }

          if (ox < 0 || ox >= n || oy < 0 || oy >=  n || grid[oy][ox].obstruction) {
            LOG && console.log(x, y, `is blocked in the direciton: ${direction}`)
            grid[y][x][direction] = false;
            return
          } else {
            LOG && console.log(x, y, `connects (${grid[oy][ox][opposite]}) in direction: ${direction}`)
            grid[y][x][direction] = grid[oy][ox][opposite];
            return
          }

          LOG && console.log(x, y, grid[x][y], direction, "veryyy weird")
        });


        const counts = countTruesFalses(grid[y][x])

        if (counts.includes(2)) {
          LOG && console.log('counts', counts)
          Object.keys(directionToDiff).forEach((direction) => {
            if (grid[y][x][direction] === undefined) {
              grid[y][x][direction] = (counts.findIndex((e) => e === 2) === 1);
            }
          })
          LOG && console.log('before', before)
          LOG && console.log('after', grid[y][x])


          discovered = true;
          grid[y][x].visited = true;
          grid[y][x].obstruction = isNewObstruction(grid[y][x])

          LOG && console.log('discovered', x, y, "is a", symbolFromData(grid[y][x]))
          LOG && console.log(gridToString(grid))
          LOG && console.log()
        }

      }
    }
    LOG && console.log("e".repeat(process.stdout.columns));

    if (!discovered) {
      LOG && console.log("didn't discover")
      break;
    }
  }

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

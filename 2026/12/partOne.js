const UP = 0b1000
const DOWN = 0b0100
const LEFT = 0b0010
const RIGHT = 0b0001
const inf32 = 0xffffffff;
const SIDE_ARRAY_SIZE = (UP | DOWN | LEFT | RIGHT) + 1;

const sides = [UP, DOWN, LEFT, RIGHT];

const getSideFromCoordinate = (x, y, n, m) => {
  // corners don't make sense, we don't handle those
  if (x === 0) return LEFT;
  if (x === m - 1) return RIGHT;
  if (y === 0) return UP;
  if (y === n - 1) return DOWN;
  throw new Error("Not on an side");
}

const emptyNode = () => {
  return new Uint32Array(SIDE_ARRAY_SIZE).fill(inf32);
};

const parseInput = (input) => {
  const parsed = input
    .trim()
    .split(new RegExp('\r?\n'.repeat(3)))
    .map((group) => {
      const [label, recursive, mundane] = group.split(new RegExp('\r?\n'.repeat(2)));

      const labelParsed = label.match(/Room "(?<letter>[A-Za-z0-9])"/)
      const { letter } = labelParsed.groups;

      return {
        letter,
        recursive: recursive.split('\n').map((l) => l.split('')),
        mundane: mundane.split('\n').map((l) => l.split('')),
      };
    })

  return parsed
};

const OFFSETS = [
  [0, 1], // right
  [1, 0], // up
  [0, -1], // left
  [-1, 0], // down
];
const hash = (x, y) => `${x} ${y}`;
const mundaneBfs = (sx, sy, mundane) => {
  if (mundane[sy][sx] !== '.') return false;

  const distances = new Map();
  distances.set(hash(sx, sy), 0);

  const queue = [[sx, sy]];
  while (queue.length > 0) {
    const [x, y] = queue.shift();
    const key = hash(x, y);
    const distance = distances.get(key);

    for (let i = 0; i < OFFSETS.length; ++i) {
      const [dx, dy] = OFFSETS[i];
      const [nx, ny] = [x + dx, y + dy];
      if (mundane?.[ny]?.[nx] !== '.') {
        continue;
      }

      const newKey = hash(nx, ny);

      if (!distances.has(newKey)) {
        distances.set(newKey, distance + 1);
        queue.push([nx, ny]);
      }
    }
  }

  return distances;
};

const mundaneSideBfs = (mundane) => {
  // console.log("Finding distances for");
  // console.log(mundane);
  const n = mundane.length;
  const m = mundane[0].length

  // go over each side and run bfs from anywhere you can
  let x = 0;
  let y = 0;
  let offsetIndex = 0;
  const distancesMap = new Map();

  while (offsetIndex < OFFSETS.length) {
    const [dx, dy] = OFFSETS[offsetIndex];
    let nx = x + dx;
    let ny = y + dy;

    if (nx === 0 && ny === 0) {
      break;
    }

    if (nx >= m || nx < 0 || ny >= n || ny < 0) {
      ++offsetIndex;
      continue;
    }

    x = nx;
    y = ny;

    const distances = mundaneBfs(x, y, mundane);
    if (distances) {
      const side = getSideFromCoordinate(x, y, n, m);
      distancesMap.set(side, [x, y, distances]);
    }
  }

  const node = emptyNode();
  // console.log(distancesMap);
  for (let i = 0; i < sides.length; ++i) {
    for (let ii = i + 1; ii < sides.length; ++ii) {
      const [ax, ay, distancesA] = distancesMap.get(sides[i]);
      const [bx, by, distancesB] = distancesMap.get(sides[ii]);
      if (!distancesA || !distancesB) {
        continue;
      }

      const distanceAToB = distancesA.get(hash(bx, by));
      const distanceBToA = distancesB.get(hash(ax, ay));

      // console.log()
      // console.log(`From ${ax} ${ay} the distances are`);
      // console.log(distancesA);
      // console.log(`From ${bx} ${by} the distances are`);
      // console.log(distancesB);
      // console.log({ distanceAToB, distanceBToA });

      if (distanceAToB !== distanceBToA) {
        throw new Error("This should always be the case");
      }

      if (distanceAToB === undefined) {
        continue;
      }

      node[sides[i] | sides[ii]] = distanceAToB;
    }
  }

  // for (let i = 0; i < node.length; ++i) {
  //   console.log(i.toString(2).padStart(4, '0'), node[i]);
  // }

  return node;
};

const handleMundanes = (parsed) => {
  parsed.mundane = mundaneSideBfs(parsed.mundane);
  parsed.levels = Array.from({ length: 8 }, emptyNode);
  parsed.levels[0] = parsed.mundane;

  return parsed;
};

const recursiveBfs = (sx, sy, mundane) => {
  if (mundane[sy][sx] !== '.') return false;

  const distances = new Map();
  distances.set(hash(sx, sy), 0);

  const queue = [[sx, sy]];
  while (queue.length > 0) {
    const [x, y] = queue.shift();
    const key = hash(x, y);
    const distance = distances.get(key);

    for (let i = 0; i < OFFSETS.length; ++i) {
      const [dx, dy] = OFFSETS[i];
      const [nx, ny] = [x + dx, y + dy];
      if (mundane?.[ny]?.[nx] !== '.') {
        continue;
      }

      const newKey = hash(nx, ny);

      if (!distances.has(newKey)) {
        distances.set(newKey, distance + 1);
        queue.push([nx, ny]);
      }
    }
  }

  return distances;
};

const recursiveSideBfs = (mundane) => {
  // console.log("Finding distances for");
  // console.log(mundane);
  const n = mundane.length;
  const m = mundane[0].length

  // go over each side and run bfs from anywhere you can
  let x = 0;
  let y = 0;
  let offsetIndex = 0;
  const distancesMap = new Map();

  while (offsetIndex < OFFSETS.length) {
    const [dx, dy] = OFFSETS[offsetIndex];
    let nx = x + dx;
    let ny = y + dy;

    if (nx === 0 && ny === 0) {
      break;
    }

    if (nx >= m || nx < 0 || ny >= n || ny < 0) {
      ++offsetIndex;
      continue;
    }

    x = nx;
    y = ny;

    const distances = bfs(x, y, mundane);
    if (distances) {
      const side = getSideFromCoordinate(x, y, n, m);
      distancesMap.set(side, [x, y, distances]);
    }
  }

  const node = emptyNode();
  // console.log(distancesMap);
  for (let i = 0; i < sides.length; ++i) {
    for (let ii = i + 1; ii < sides.length; ++ii) {
      const [ax, ay, distancesA] = distancesMap.get(sides[i]);
      const [bx, by, distancesB] = distancesMap.get(sides[ii]);
      if (!distancesA || !distancesB) {
        continue;
      }

      const distanceAToB = distancesA.get(hash(bx, by));
      const distanceBToA = distancesB.get(hash(ax, ay));

      // console.log()
      // console.log(`From ${ax} ${ay} the distances are`);
      // console.log(distancesA);
      // console.log(`From ${bx} ${by} the distances are`);
      // console.log(distancesB);
      // console.log({ distanceAToB, distanceBToA });

      if (distanceAToB !== distanceBToA) {
        throw new Error("This should always be the case");
      }

      if (distanceAToB === undefined) {
        continue;
      }

      node[sides[i] | sides[ii]] = distanceAToB;
    }
  }

  // for (let i = 0; i < node.length; ++i) {
  //   console.log(i.toString(2).padStart(4, '0'), node[i]);
  // }

  return node;
};


const handleRecursive = (graph) => {
  console.log(graph)


};

export const partOne = (input) => {
  const parsed = parseInput(input);
  const graphs = parsed.map(handleMundanes);
  graphs.forEach(handleRecursive);
  // console.log(graphs)
};

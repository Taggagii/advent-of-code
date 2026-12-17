const UP = 0b1000
const DOWN = 0b0100
const LEFT = 0b0010
const RIGHT = 0b0001
const Infinity32 = 0xffffffff;
const SIDE_ARRAY_SIZE = (UP | DOWN | LEFT | RIGHT) + 1;

const logging = {
  all: false,
  relationship: false,
  simplification: false,
  entry: false,
};

const sides = [RIGHT, UP, LEFT, DOWN];

const getSideFromCoordinate = (x, y, n, m) => {
  // corners don't make sense, we don't handle those
  if (x === 0) return LEFT;
  if (x === m - 1) return RIGHT;
  if (y === 0) return UP;
  if (y === n - 1) return DOWN;
  throw new Error("Not on an side");
}

const emptyNode = () => {
  return new Uint32Array(SIDE_ARRAY_SIZE).fill(Infinity32);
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
        levels: [],
      };
    })
    .reduce((graphMap, graph) => {
      graphMap.set(graph.letter, graph);
      return graphMap;
    }, new Map);

  return parsed;
};

const checkIfNodeConnectsInADirection = (node, relationship) => {
  logging.relationship && console.log('Relationship:', relationship.toString(2).padStart(4, '0'))

  for (let i = 0; i < node.length; ++i) {
    logging.relationship && console.log('Connection:', i.toString(2).padStart(4, '0'), Boolean(i & relationship), node[i])
    if ((i & relationship) && node[i] !== Infinity32) {
      logging.relationship && console.log('Found')
      return true
    }
  }

  return false;
}

const opposites = emptyNode();
opposites[LEFT] = RIGHT;
opposites[RIGHT] = LEFT;
opposites[UP] = DOWN;
opposites[DOWN] = UP;
const OFFSETS = [
  [1, 0], // right
  [0, 1], // up
  [-1, 0], // left
  [0, -1], // down
];
const hash = (x, y) => `${x} ${y}`;
const getDistances = (sx, sy, startingEntrySide, graph, graphs, level) => {
  const findNormalizedForLetter = (letter) => {
    const normalized = graphs.get(String(letter)).levels.at(level - 1);
    return normalized;
  };

  if (!checkIfNodeConnectsInADirection(findNormalizedForLetter(graph[sy][sx]), startingEntrySide)) {
    logging.entry && console.log(`Cannot enter at ${sx} ${sy} from ${startingEntrySide}`);
    return false;
  }
  // console.log("Running funky bfs from", sx, sy)

  const distances = new Map();
  distances.set(hash(sx, sy), 0);

  const queue = [[sx, sy, startingEntrySide]];
  while (queue.length > 0) {
    // console.log(distances)
    const [x, y, entrySide] = queue.shift();
    const key = hash(x, y);
    const distance = distances.get(key);

    for (let i = 0; i < OFFSETS.length; ++i) {
      const side = sides[i];
      if (opposites[side] === entrySide) continue;

      const [dx, dy] = OFFSETS[i];
      const [nx, ny] = [x + dx, y + dy];
      if (
        !graph?.[ny]?.[nx]
        || findNormalizedForLetter(graph[y][x])[entrySide | side] === Infinity32
        || !checkIfNodeConnectsInADirection(findNormalizedForLetter(graph[ny][nx]), opposites[side])
        // || !checkIfNodeConnectsInADirection(findNormalizedForLetter(graph[ny][nx]), side)
        // || !checkIfNodeConnectsInADirection(findNormalizedForLetter(graph[y][x]), opposites[side])
      ) {
        logging.entry && console.log(`Trying to go +[${dx} ${dy}] into ${nx} ${ny} from ${x} ${y}`)
        logging.entry && console.log(`At ${x} ${y} (${graph[y][x]}) there is no entry point into ${graph?.[ny]?.[nx]} from ${opposites[side].toString(2).padStart(4, '0')}`)
        continue;
      }

      // console.log('thingy')
      // console.log(normalized?.[ny]?.[nx])
      // console.log(normalized?.[ny]?.[nx]?.every((element) => element === Infinity32))

      const newKey = hash(nx, ny);
      const newDistance = distance + findNormalizedForLetter(graph[y][x])[entrySide | side];
      if (newDistance >= Infinity32) {
        console.log(distances)
        console.log("Connecting", graph[ny][nx], "to", graph[y][x], "on", side.toString(2).padStart(4, '0'));
        console.log(findNormalizedForLetter(graph[ny][nx]))
        console.log(findNormalizedForLetter(graph[y][x]))
        console.log((entrySide | side).toString(2).padStart(4, '0'))
        console.log(entrySide | side)
        console.log(findNormalizedForLetter(graph[y][x])[entrySide | side])
        console.log(graph[y][x])
        throw new Error("you're adding inf to something")
      }

      if (!distances.has(newKey) || distances.get(newKey) > newDistance) {
        distances.set(newKey, newDistance);
        queue.push([nx, ny, opposites[side]]);
      }
    }
  }

  return distances;
};

const simplifyIntoNode = (graph, graphs, level) => {
  // console.log("Finding distances for");
  // console.log(normalized);
  const n = graph.length;
  const m = graph[0].length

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

    logging.simplification && console.log("Getting distance for:", x, y)
      const side = getSideFromCoordinate(x, y, n, m);
    const distances = getDistances(x, y, side, graph, graphs, level);
    if (distances) {
      if (x !== Math.floor(n / 2) && y !== Math.floor(m / 2)) {
        // console.log(x, y, n, m)
        // throw new Error("nightmare")
        continue
      }
      logging.simplification && console.log(x, y, side)
      distancesMap.set(side, [x, y, distances]);
    }
  }

  const node = emptyNode();
  // console.log(distancesMap);
  for (let i = 0; i < sides.length; ++i) {
    for (let ii = i + 1; ii < sides.length; ++ii) {
      const [ax, ay, distancesA] = distancesMap.get(sides[i]) ?? [];
      const [bx, by, distancesB] = distancesMap.get(sides[ii]) ?? [];
      if (!distancesA || !distancesB) {
        continue;
      }

      const distanceAToB = distancesA.get(hash(bx, by));
      const distanceBToA = distancesB.get(hash(ax, ay));

      logging.combine && console.log()
      logging.combine && console.log(`From ${ax} ${ay} the distances are`);
      logging.combine && console.log(distancesA);
      logging.combine && console.log(`From ${bx} ${by} the distances are`);
      logging.combine && console.log(distancesB);
      logging.combine && console.log({ distanceAToB, distanceBToA });

      if (distanceAToB !== distanceBToA) {
        console.log()
        console.log(`From ${ax} ${ay} the distances are`);
        console.log(distancesA);
        console.log(`From ${bx} ${by} the distances are`);
        console.log(distancesB);
        console.log({ distanceAToB, distanceBToA });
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

const solveLatestLevel = (graphs, graphSource, level) => {
  graphs.keys().forEach((letter) => {
    if (['#', '.'].includes(letter)) return;
    console.log("simplifying", letter);
    console.log(graphs.get(letter)[graphSource])
    const node = simplifyIntoNode(graphs.get(letter)[graphSource], graphs, level);
    // console.log(node)
    graphs.get(letter).levels.push(node)
  });


  // const simplified = simplifyNormalizedIntoNode(graph.levels[graph.levels.length - 1]);
  // // console.log("this should just be a node")
  // // console.log(simplifed);
  // return simplified;
};


export const partOne = (input) => {
  const graphs = parseInput(input);
  graphs.set('#', { levels: [emptyNode()] });
  graphs.set('.', { levels: [emptyNode().fill(1)] });
  solveLatestLevel(graphs, 'mundane', 1);
  console.log('O'.repeat(process.stdout.columns))
  // logging.simplification = true;
  // logging.relationship = true;
  logging.entry = true;
  logging.combine = true;
  solveLatestLevel(graphs, 'recursive', 1);
  graphs.forEach((graph) => {
    console.log(graph.levels.at(-1));
  })
  // solveLatestLevel(graphs, 'recursive', 8);

};

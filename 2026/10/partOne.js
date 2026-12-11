const directions = {
  right: [1, 0],
  left: [-1, 0],
  up: [0, 1],
  down: [0, -1],
};

const hashLocation = (x, y, rowSize) => {
  return x + (y * rowSize);
}

const dehashLocation = (hash, rowSize) => {
  return [hash % rowSize, Math.floor(hash / rowSize)];
}

const findRobotsAndShelters = (region) => {
  const robots = [];
  const shelters = [];

  for (let y = 0; y < region.length; ++y) {
    for (let x = 0; x < region[y].length; ++x) {
      if (region[y][x] === '@') {
        robots.push([x, y]);
      }
      if (region[y][x] === 'S') {
        shelters.push([x, y]);
      }
    }
  }

  return { robots, shelters };
}

export const bfsDistances = (x, y, region) => {
  const n = region.length;
  const m = region[0].length;

  const distances = new Map()
  const queue = [[x, y]];

  let frontier = 0;
  while (queue.length > 0) {
    const frontierLength = queue.length
    for (let _ = 0; _ < frontierLength; ++_) {
      const [cx, cy] = queue.shift();
      distances.set(hashLocation(cx, cy, m), frontier);

      Object.keys(directions).forEach((direction) => {
        const [dx, dy] = directions[direction];
        const [ox, oy] = [cx + dx, cy + dy];

        if (!distances.has(hashLocation(ox, oy, m)) && ['.', 'S'].includes(region[oy][ox])) {
          queue.push([ox, oy]);
        }
      });
    }

    frontier++;
  }
  
  return distances;
}

const timeToShelters = (region) => {
  const n = region.length;
  const m = region[0].length;

  const { robots, shelters } = findRobotsAndShelters(region);

  // console.log({ robots })
  // console.log({ shelters })

  const robotDistances = robots.flatMap((robot) => {
    const [rx, ry] = robot;

    const distances = bfsDistances(rx, ry, region);
    // console.log(distances)

    return shelters
      .map((shelter) => {
        const [sx, sy] = shelter;
        return distances.get(hashLocation(sx, sy, m));
      })
      .filter((element) => element !== undefined)
  });

  // console.log(region.map((a) => a.join('')).join('\n'))
  // console.log(robotDistances)
  
  const totalInstructions = robotDistances.reduce((a, c) => a + c);

  return totalInstructions
}

export const partOne = (input) => {
  const regions = input
    .trim()
    .split(/\r?\n\r?\n/)
    .map((region) => {
      return region
        .split('\n')
        .map((row) => {
          return row.split('')
        });
    });

  const times = regions
    .map((region) => {
      return timeToShelters(region)
    })


  console.log(times);
  const product = times.reduce((a, c) => a * c);

  console.log({ product });

  return product;


  // TODO: Return the answer.
};

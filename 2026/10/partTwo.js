import { PriorityQueue } from "@datastructures-js/priority-queue";

const directions = {
  right: [1, 0],
  left: [-1, 0],
  up: [0, 1],
  down: [0, -1],
};

const hashLocation = (x, y, rowSize) => {
  // return x + (y * rowSize);
  return `${x} ${y}`
};

const hashRobots = (robots, rowSize) => {
  const hash = robots
    .map((robot) => hashLocation(...robot, rowSize))
    .join(',');
  // console.log('robots', robots)
  // console.log(hash)
  return hash
};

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

const moveInDirection = (x, y, direction, region) => {
  const [dx, dy] = directions[direction];
  const [ox, oy] = [x + dx, y + dy];

  if (!['.', 'S', '@'].includes(region?.[oy]?.[ox])) {
    return { moved: false, location: [x, y] };
  }

  return { moved: true, location: [ox, oy] };
}

const moveRobots = (robots, direction, region) => {
  const movedData = robots.map((robot) => moveInDirection(...robot, direction, region));
  const moved = movedData.some((data) => data.moved);

  const newRobots = movedData.map((data) => data.location);

  return { moved, newRobots };
}

const stoppingPoint = (robots, region) => {
  let count = 0
  for (let r = 0; r < robots.length; r++) {
    const [x, y] = robots[r];
    if (region[y][x] !== 'S') {
      // console.log(`${x} ${y} is a ${region[y][x]} not S`)
      return false
    } else {
      // console.log("Good:", ++count)
    }
  }

  return true;
}

const bfsDistances = (x, y, region) => {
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

        if (!distances.has(hashLocation(ox, oy, m)) && ['.', 'S', '@'].includes(region[oy][ox])) {
          queue.push([ox, oy]);
        }
      });
    }

    frontier++;
  }

  return distances;
}

const bfsDistancesAStar = (robots, region, shelters) => {
  const m = region[0].length;

  const distancesFromShelters = shelters.map((shelter) => bfsDistances(...shelter, region));

  const estimate = (robots) => {
    let furthestRobotDistance = 0;

    robots.forEach(([rx, ry]) => {
      const hash = hashLocation(rx, ry, m);
      let nearestShelterDistance = Infinity;

      distancesFromShelters.forEach((distancesMap) => {
        const distance = distancesMap.get(hash);

        nearestShelterDistance = Math.min(nearestShelterDistance, (distance ?? Infinity));
      });

      if (nearestShelterDistance === Infinity) {
        throw new Error("somethings wrong with the bfs heuristic");
      }

      if (nearestShelterDistance > furthestRobotDistance) {
        furthestRobotDistance = nearestShelterDistance;
      }
    });

    return furthestRobotDistance;
  };

  // const queue = [robots]
  // const distances = new Map() 

  const distances = new Map();
  distances.set(hashRobots(robots, m), 0)
  const queue = new PriorityQueue((a, b) => a.priority - b.priority);
  queue.push({ robots, depth: 0, priority: estimate(robots) });


  // const visited = new Set();

  // for (let head = 0; head < queue.length; ++head) {
  //   const currentRobots = queue[head];
  //   queue[head] = null;
  // while (queue.length > 0) {
  while (!queue.isEmpty()) {
    // const currentRobots = queue.shift();
    // const currentDepth = distances.get(currentHash);
    const { robots: currentRobots, depth: currentDepth } = queue.pop();
    const currentHash = hashRobots(currentRobots, m);

    if (currentDepth !== distances.get(currentHash)) {
      continue;
    }

    if (stoppingPoint(currentRobots, region)) {
      // if (hashRobots(currentRobots, m) === endString) {
      // console.log("stopping point?")
      return { currentRobots, distances }
    } else {
      // console.log("match")
      // console.log(endString, hashRobots(currentRobots, m))
    }

    // console.log()
    Object.keys(directions).forEach((direction) => {
      // const testingRobots = structuredClone(currentRobots)
      const { moved, newRobots } = moveRobots(currentRobots, direction, region);
      const newHash = hashRobots(newRobots, m);
      const newDepth = currentDepth + 1;

      // if (moved && !distances.has(newHash)) {
      //   distances.set(newHash, currentDepth + 1);
      //   queue.push(newRobots)
      // }
      if (moved && newDepth < (distances.get(newHash) ?? Infinity)) {
        distances.set(newHash, newDepth);
        queue.push({
          robots: newRobots,
          depth: newDepth,
          priority: newDepth + estimate(newRobots),
        });
      }
    });
  }
  
  throw new Error("We aren't finding a stopping point");
  return distances
}

const timeToShelters = (region) => {
  const { robots, shelters } = findRobotsAndShelters(region);

  // console.log({ robots })
  // console.log({ shelters })
  // console.log("need to get to", shelters);

  const { currentRobots, distances } = bfsDistancesAStar(robots, region, shelters);
  console.log(distances.get(hashRobots(currentRobots, region[0].length)))
  
  // const totalInstructions = robotDistances.reduce((a, c) => a + c);

  // return distances.get(hashRobots(shelters, 0));
  return distances.get(hashRobots(currentRobots, region[0].length))
}

export const partTwo = (input) => {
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
}

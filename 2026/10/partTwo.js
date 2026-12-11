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

const bfsDistances = (robots, region, endString) => {
  const m = region[0].length;

  const queue = [robots]
  const distances = new Map() 
  distances.set(hashRobots(robots, m), 0)
  // const visited = new Set();

  // for (let head = 0; head < queue.length; ++head) {
  //   const currentRobots = queue[head];
  //   queue[head] = null;
  while (queue.length > 0) {
    const currentRobots = queue.shift();
    const currentHash = hashRobots(currentRobots, m);
    const currentDepth = distances.get(currentHash);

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

      if ((moved || true) && !distances.has(newHash)) {
        distances.set(newHash, currentDepth + 1);
        queue.push(newRobots)

        // console.log(`moved ${hashRobots(currentRobots, m).split(',').join(', ')} -${direction}->\t ${hashRobots(newRobots, m).split(',').join(', ')}`);
      } else {
        // if (moved) {
        //   console.log("already seen", newRobots);
        // }
        // if (!moved) {
        //   console.log("didn't move")
        //   console.log(currentRobots)
        //   console.log(newRobots)
        // }
        // console.log()
      }
    });
  }
  
  // throw new Error("We aren't finding a stopping point");
  return distances
}

const timeToShelters = (region) => {
  const { robots, shelters } = findRobotsAndShelters(region);

  // console.log({ robots })
  // console.log({ shelters })
  // console.log("need to get to", shelters);

  const { currentRobots, distances } = bfsDistances(robots, region, hashRobots(shelters, 0));
  console.log(distances.get(hashRobots(shelters, 0)))
  
  // const totalInstructions = robotDistances.reduce((a, c) => a + c);

  return distances.get(hashRobots(shelters, 0));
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

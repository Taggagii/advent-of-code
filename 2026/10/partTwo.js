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
  console.log('robots', robots)
  const hash = robots.map((robot) => hashLocation(...robot, rowSize)).join(',');
  console.log(hash)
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

  if (!['.', 'S'].includes(region?.[oy]?.[ox])) {
    return { moved: false, location: [x, y] };
  }

  return { moved: true, location: [ox, oy] };
}

const moveRobots = (robots, direction, region) => {
  const movedData = robots.map((robot) => moveInDirection(...robot, direction, region));
  const moved = movedData.reduce((a, c) => {
    return a && c.moved;
  }, true);

  const newRobots = movedData.map((data) => data.location);

  return { moved, locations: newRobots };
}

const stoppingPoint = (robots, region) => {
  for (let r = 0; r < robots.length; r++) {
    const [x, y] = robots[r];
    if (region[y][x] !== 'S') {
      console.log(`${x} ${y} is a ${region[y][x]} not S`)
      return false
    }
  }

  return true;
}

const bfsDistances = (robots, region) => {
  const m = region[0].length;

  const distances = new Map() 
  const queue = [robots]
  // const visited = new Set();

  let frontier = 0;
  while (queue.length > 0) {
    const frontierLength = queue.length
    for (let _ = 0; _ < frontierLength; ++_) {
      const currentRobots = queue.shift();
      // console.log(currentRobots)
      distances.set(hashRobots(currentRobots, m), frontier); // current set of locations save
    
      if (stoppingPoint(currentRobots, region)) {
        return { currentRobots, distances }
      }

      Object.keys(directions).forEach((direction) => {
        const { moved, newRobots } = moveRobots(currentRobots, direction, region);

        console.log(newRobots)
        // console.log(`moved ${hashRobots(currentRobots, m)} ${direction} -> ${hashRobots(newRobots, m)}`);
         
        if (moved && !distances.has(hashRobots(newRobots, m))) {
          queue.push(newRobots)
        }
      });
    }

    frontier++;
  }
  
  throw new Error("We aren't finding a stopping point");
}

const timeToShelters = (region) => {
  const { robots, shelters } = findRobotsAndShelters(region);

  // console.log({ robots })
  // console.log({ shelters })
  console.log("need to get to", shelters);

  const { currentRobots, distances } = bfsDistances(robots, region);
  console.log(currentRobots)
  console.log(distances)
  
  // const totalInstructions = robotDistances.reduce((a, c) => a + c);

  return 0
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

  timeToShelters(regions[0])

  // const times = regions
  //   .map((region) => {
  //     return timeToShelters(region)
  //   })
  //
  //
  // console.log(times);
  // const product = times.reduce((a, c) => a * c);
  //
  // console.log({ product });
  //
  // return product;


  // TODO: Return the answer.
};

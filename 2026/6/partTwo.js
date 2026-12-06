import { printGraph, buildGraph, bfs } from "./partOne.js";


let totals = new Map();
const timeWrapper = (myFunction) => {
  const { name } = myFunction;
  if (!totals.has(name)) {
    totals.set(name, 0);
  }

  return (...params) => {
    const s = performance.now();
    const result = myFunction(...params);
    const e = performance.now();

    totals.set(name, totals.get(name) + (e - s));
    return result;
  }
}

const twoBfs = timeWrapper(bfs);
const twoBuildGraph = timeWrapper(buildGraph);

const allCoordiateOptions = timeWrapper(function allCoordiateOptions(sourceCoordinate, distance) {
  const options = [];
  // console.log("distance:", distance)
  for (let i = 0; i <= distance; ++i) {
    const offsets = [
      [distance - i, i],
      [-(distance - i), i],
      [distance - i, -i],
      [-(distance - i), -i],
    ].filter(([x, y]) => !Object.is(x, -0) && !Object.is(y, -0))

    options.push(...offsets.map(([dx, dy]) => [sourceCoordinate[0] + dx, sourceCoordinate[1] + dy]));
  }

  return options;
});

const hashCoord = timeWrapper(function hashCoord(coord) {
  return `${coord[0]} ${coord[1]}`;
});

const findOverlappingCoordinates = timeWrapper(function findOverlappingCoordinates(coordinates) {
  const counts = new Map();

  for (let i = 0; i < coordinates.length; ++i) {
    for (let ii = 0; ii < coordinates[i].length; ++ii) {
      const coordinate = coordinates[i][ii]
      const coordinateHash = hashCoord(coordinate);

      if (!counts.has(coordinateHash)) {
        counts.set(coordinateHash, 1);
      } else {
        counts.set(coordinateHash, counts.get(coordinateHash) + 1);
      }
    }
  }

  const pairs = Array.from(counts).filter(([coordinate, count]) => count >= coordinates.length);

  return pairs;
});

export const partTwo = (input) => {
  const ts = performance.now()

  const buildGraph_s = performance.now()
  input = input
    .trim()
    .split(/\r?\n/)

  const trueDesired = Number(input[0]);
  const knownsInput = input.slice(1, 4).map((known) => known.split(',').map(Number));
  const graphInformation = input
    .slice(4)
    .map((mapping) => {
      const [source, children] = mapping.split('-')
      return [
        Number(source),
        children.trim().split(',').map(Number),
      ];
    });

  const graph = twoBuildGraph(graphInformation);
  const knowns = Array.from({ length: graph.length });
  knowns[1] = [knownsInput[0]];
  knowns[2] = [knownsInput[1]];
  knowns[3] = [knownsInput[2]];
  const buildGraph_e = performance.now()
  totals.set("buildGraph", totals.get('buildGraph') + (buildGraph_e - buildGraph_s));

  // console.log(knowns);
  // const distances = Array.from({ length: graph.length }, (v, index) => twoBfs(graph, index))
  const distances = Array.from({ length: graph.length }, () => undefined);

  const s = performance.now()
  let previousKnownKnows = 0;
  let knownKnowns = 3;

  const findOverlapsFor = timeWrapper(function findOverlapsFor(d) {
    if (knowns[d] !== undefined) {
      // console.log('skip')
      return;
    }

    const optionGroups = [];
    for (let i = 0; i < graph.length; ++i) {
      if (knowns[i] !== undefined && knowns[i].length === 1) {
        if (distances[d] === undefined) {
          distances[d] = twoBfs(graph, d);
        }
        optionGroups.push(allCoordiateOptions(knowns[i][0], distances[d][i]));
      }
    }

    const overlap = findOverlappingCoordinates(optionGroups);
    // console.log(overlap.map(([coord, count]) => coord.split(' ').map(Number)))
    // console.log(overlap)

    previousKnownKnows = knownKnowns;
    if (overlap.length === 1) {
      knownKnowns += 1;
      // console.log(d, '->', overlap[0][0])
      knowns[d] = overlap.map(([coord, count]) => coord.split(' ').map(Number));
    } else {
      // console.log(knowns)
    }
  });


  while (previousKnownKnows !== knownKnowns && knowns[trueDesired] === undefined) {
    // console.log('kk', knownKnowns, previousKnownKnows)
    for (let d = 0; d < graph.length; ++d) {
      findOverlapsFor(d);
      findOverlapsFor(trueDesired);
      if (knowns[trueDesired] !== undefined) break;
    }
  }
  const e = performance.now()
  totals.set('rest', e - s);
  

  const te = performance.now()
  totals.set("total", te - ts);

  console.log("Times (ms)", totals);
  console.log(knowns[trueDesired], knownKnowns);

  return knowns[trueDesired].join(',')
  

};

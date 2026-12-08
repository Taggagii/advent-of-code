export const printGraph = (graph) => {
  graph.forEach((thing, i) => {
    console.log(i, thing)
  });
}

export const buildGraph = (input) => {
  const LOG = false;

  const maxNumber = input.reduce((biggest, current) => {
    return Math.max(biggest, current[0]);
  }, 0) + 1;

  const graph = Array.from({ length: maxNumber }, () => []);
  
  input.forEach(([parent, children]) => {
    children.forEach((child) => {
      graph[child].push(parent);
      graph[parent].push(child);
    });
  });

  LOG && printGraph(graph);

  return graph;
}

export const bfs = (graph, i) => {
  const distances = Array.from(graph, () => undefined);

  const stack = [i];
  let frontierIteration = 0;
  while (stack.length > 0) {
    const frontierSize = stack.length;
    for (let i = 0; i < frontierSize; ++i) {
      const item = stack.shift();
      if (distances[item] !== undefined) {
        continue;
      }

      distances[item] = frontierIteration;
      stack.push(...graph[item]);
    }

    frontierIteration += 1;
  }

  return distances;
}

const bfsSortChildren = (graph) => {
  let smallestSum = Infinity;
  let smallestIndex = -1;

  for (let i = 1; i < graph.length; ++i) {
    const distances = bfs(graph, i);
    const sum = distances.reduce((acc, cur) => acc + (cur ?? 0), 0);

    if (smallestSum > sum && sum > 0) {
      // console.log("new smallest sum", smallestSum, smallestIndex);
      smallestSum = sum;
      smallestIndex = i;
    }
  }

  console.log(smallestSum, smallestIndex);

  return smallestIndex
};

export const partOne = (input) => {
  input = input
    .trim()
    .split(/\r?\n/)
    .map((mapping) => {
      const [source, children] = mapping.split('-')
      return [
        Number(source),
        children.trim().split(',').map(Number),
      ];
    });

  const graph = buildGraph(input);

  const middle = bfsSortChildren(graph);

  console.log({ middle });

  return middle;
};

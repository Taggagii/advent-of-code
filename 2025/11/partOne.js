// const input = `aaa: you hhh
// you: bbb ccc
// bbb: ddd eee
// ccc: ddd eee fff
// ddd: ggg
// eee: out
// fff: out
// ggg: out
// hhh: ccc fff iii
// iii: out`;
//
const { readInput } = require("../../utils/input.cjs");
const input = readInput(__filename);


const graph = input.trim().split('\n').reduce((graph, node) => {
		const [name, childrenString] = node.split(':');
		const children = childrenString.trim().split(' ');

		return {
				...graph,
				[name]: {
						children,
						touched: false,
				},
		};
}, {});


// create the touched graph and the reverse touched graph
const edge = ['you'];
const reverseGraph = {};
while (edge.length) {
		const edgeName = edge.pop();
		if (edgeName === 'out') {
				continue;
		}

		const edgeNode = graph[edgeName];

		if (edgeNode.touched) {
				continue
		}

		edgeNode.touched = true;

		edgeNode.children.forEach((child) => {
				edge.push(child)

				if (!Object.prototype.hasOwnProperty.call(reverseGraph, child)) {
						reverseGraph[child] = {
								parents: [],
								interactions: 0,
								uniquePaths: 0,
						};
				}
				reverseGraph[child].parents.push(edgeName);
		});
}

Object.keys(graph).forEach((nodeName) => graph[nodeName].touched || delete graph[nodeName]);


// go from the bottom up starting at "out", for each node add the amount of unique paths to that node, bubble up when it's been touched by all it's children

reverseGraph['out'].uniquePaths = 1;
graph['out'] = {
		children: []
}

// console.log(graph)
// console.log(reverseGraph);

const reverseEdge = ['out'];
while (reverseEdge.length) {
		// console.log(reverseGraph)
		const edgeName = reverseEdge.pop();
		const edgeNode = reverseGraph[edgeName];
		// console.log(`Backwards hitting '${edgeName}'`);

		if (edgeNode.interactions < graph[edgeName].children.length) {
				// console.log(edgeName, edgeNode, 'hasnt been fully summed yet');
				continue;
		}

		edgeNode.parents.forEach((parentName) => {
				// console.log('upwards hitting parent:', parentName);

				if (!Object.prototype.hasOwnProperty.call(reverseGraph, parentName)) {
						reverseGraph[parentName] = {
								parents: [],
								interactions: 0,
								uniquePaths: 0,
						}

				}

				reverseGraph[parentName].interactions += 1;
				reverseGraph[parentName].uniquePaths += edgeNode.uniquePaths;
				reverseEdge.push(parentName);
		});
}



//
// console.log(graph);
//
// const touchedGraph = JSON.parse(JSON.stringify(graph));
//
// console.log(touchedGraph);
//


console.log(reverseGraph)


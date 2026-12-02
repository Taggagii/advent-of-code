// const input = `svr: aaa bbb
// aaa: fft
// fft: ccc
// bbb: tty
// tty: ccc
// ccc: ddd eee
// ddd: hub
// hub: fff
// eee: dac
// dac: fff
// fff: ggg hhh
// ggg: out
// hhh: out`;

const { readInput } = require("../../utils/input.cjs");
const input = readInput(__filename);

const graphNodeTemplate = (childrenValues, parentValues) => ({
	children: childrenValues ?? [],
	parents: parentValues ?? [],
	related: {},
});


const addParents = (graph) => {
	Object.keys(graph).forEach((parentName) => {
		const parent = graph[parentName];
		parent.children.forEach((childName) => {
			if (!Object.prototype.hasOwnProperty.call(graph, childName)) {
				graph[childName] = graphNodeTemplate([], []);
			}

			graph[childName].parents.push(parentName);
		});
	});
}


const populateRelated = (graph, from, reverse = false) => {
	const edge = [from]

	const relative = `${from}-${reverse ? 'ancestor' : 'descendant'}`

	while (edge.length) {
		// console.log(edge);
		const edgeName = edge.pop();

		if (!Object.prototype.hasOwnProperty.call(graph, edgeName)) {
			graph[edgeName] = graphNodeTemplate([], []);
		}

		const edgeNode = graph[edgeName];

		if (edgeNode.related[relative]) {
			continue;
		}

		edgeNode.related[relative] = true;

		const neighbourDirection = reverse ? 'parents' : 'children';
		edgeNode[neighbourDirection].forEach((relativeName) => {
			edge.push(relativeName);
		});
	}
}

const removeNodeFromGraph = (graph, nameToRemove) => {
	delete graph[nameToRemove];

	Object.keys(graph).forEach((nodeName) => {
		graph[nodeName].children = graph[nodeName].children.filter((childName) => childName !== nameToRemove);
		graph[nodeName].parents = graph[nodeName].parents.filter((parentName) => parentName !== nameToRemove);
	});
}

const filterNotRelated = (graph, to) => {
	const ancestor = `${to}-ancestor`;
	const descendant = `${to}-descendant`;
	Object.keys(graph).forEach((nodeName) => {
		if (!(graph[nodeName].related[ancestor] || graph[nodeName].related[descendant])) {
			removeNodeFromGraph(graph, nodeName);
		}

	});
}

const printGraph = (graph) => {
	Object.keys(graph).forEach((nodeName) => console.log(nodeName));
	console.log();
}

const populateUniquePathsFrom = (graph, from, reverse) => {
	Object.keys(graph).forEach((nodeName) => {
		graph[nodeName].interactions = 0;
		graph[nodeName].uniquePaths = 0;
	});

	graph[from].uniquePaths = 1;
	const neighbourDirection = reverse ? 'parents' : 'children';
	const inverseNeighbourDirection = reverse ? 'children' : 'parents';
	const edge = [from];
	while (edge.length) {
		const edgeName = edge.pop();
		const edgeNode = graph[edgeName];

		if (edgeNode.interactions < graph[edgeName][inverseNeighbourDirection].length) {
			continue;
		}

		edgeNode[neighbourDirection].forEach((nodeName) => {
			
			if (!Object.prototype.hasOwnProperty.call(graph, nodeName)) {
				throw new Error('This should never be happening with our setup');
			}

			graph[nodeName].interactions += 1;
			graph[nodeName].uniquePaths += edgeNode.uniquePaths;
			edge.push(nodeName);
		});
	}
}

const start = performance.now()
const graph = input.trim().split('\n').reduce((graph, node) => {
		const [name, childrenString] = node.split(':');
		const children = childrenString.trim().split(' ');

		return {
				...graph,
				[name]: graphNodeTemplate(children, []),
		};
}, {});

addParents(graph);
// console.log('starting graph')
// printGraph(graph)

populateRelated(graph, 'svr');
filterNotRelated(graph, 'svr');
// console.log('touched by the server')
// printGraph(graph)

populateRelated(graph, 'fft', true);
populateRelated(graph, 'fft');
filterNotRelated(graph, 'fft')
// console.log('touched by fft')
// printGraph(graph)


populateRelated(graph, 'dac', true);
populateRelated(graph, 'dac');
filterNotRelated(graph, 'dac')
// console.log('touched by dac')
// printGraph(graph)


populateUniquePathsFrom(graph, 'out', true);
// console.log(graph)
const end = performance.now()

console.log(graph['svr'].uniquePaths)
console.log(end - start)



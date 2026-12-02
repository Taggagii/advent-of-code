const { readInput } = require("../../utils/input.cjs");
const inputValues = readInput(__filename).trim();

// const inputValues = `11-22,95-115,998-1012,1188511880-1188511890,222220-222224,1698522-1698528,446443-446449,38593856-38593862,565653-565659,824824821-824824827,2121212118-2121212124`

const ranges = inputValues.split(',').map((range) => range.split('-'));
console.log(ranges);


let runningSum = 0;
const middleValues = [];

ranges.forEach(([start, end]) => {
	if (start.length % 2 && end.length % 2) {
		console.log(start, end, 'values are odd length')
		return [];
	}

	const startNumber = parseInt(start);
	const endNumber = parseInt(end);
 
	if (start.length % 2 === 0) {
		startHalf = parseInt(start.slice(0, start.length / 2));
	} else {
		startHalf = parseInt(start.slice(0, Math.max(1, Math.floor(end.length / 2) - 1)));
	}

	console.log('range:', startNumber, endNumber);
	console.log('starting half:', startHalf);

	for (let i = startHalf; true; ++i) {
		const middleNumber = parseInt(`${i}${i}`);
		if (middleNumber >= startNumber) {
			if (middleNumber <= endNumber) {
				middleValues.push(middleNumber);
				runningSum += middleNumber;
				console.log('valid:', middleNumber);
			} else {
				console.log(middleNumber, 'is too big');
				break;
			}
		} else {
			console.log(middleNumber, 'is too small');
		}
	}

	console.log();
});

console.log(JSON.stringify(middleValues, null, 2));
console.log(runningSum);
console.log(middleValues.reduce((prev, cur) => prev + cur, 0));

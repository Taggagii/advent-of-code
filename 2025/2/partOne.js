export const partOne = (ranges) => {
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

		let startHalf;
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
	return runningSum;
};

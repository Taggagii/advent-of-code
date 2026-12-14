import Day from "./day.js";

export default class Solution {
  constructor(directory) {
    const [filename, part] = process.argv.slice(2);

    this.day = new Day(directory);
    this.args = { filename, part };
  }

  readInput() {
    return this.day.readInput(this.args.filename);
  }

  runPart(part, solve) {
    let answer = solve();

    if (answer !== undefined) {
      answer = String(answer);
    }

    process.send?.({ part, answer });
  }

  runParts(partOne, partTwo) {
    const parts = new Map([
      ["1", partOne],
      ["2", partTwo],
    ]);

    const requestedPart = this.args.part;

    if (requestedPart !== undefined) {
      this.runPart(requestedPart, parts.get(requestedPart));
      return;
    }

    parts.forEach((solve, part) => {
      if (solve) {
        this.runPart(part, solve);
      }
    });
  }
}

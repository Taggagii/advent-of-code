import Day from "#tooling/helpers/day";

const puzzleDay = new Day();
const filenames = ["partOne.js", "partTwo.js", "solution.js"];

filenames.forEach((filename) => {
  puzzleDay.copyTemplate(`solution/${filename}`, filename);
});

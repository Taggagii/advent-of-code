import Day from "#tooling/helpers/day";

const puzzleDay = new Day();
const filename = process.argv[4];
const inputName = filename.replace(/\.txt$/, "");

const paths = {
  input: `inputs/${inputName}.txt`,
  answers: `answers/${inputName}.json`,
};

puzzleDay.copyTemplate("input/input.txt", paths.input);
puzzleDay.copyTemplate("input/answers.json", paths.answers);

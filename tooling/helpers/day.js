import fs from "node:fs";
import path from "node:path";

const helpersDirectory = import.meta.dirname;
const toolingDirectory = path.dirname(helpersDirectory);

const toolingPaths = {
  repository: path.dirname(toolingDirectory),
  templates: path.join(toolingDirectory, "templates"),
};

const dayPaths = {
  inputs: "inputs",
  answers: "answers",
  solution: "solution.js",
};

class Directory {
  constructor(directory) {
    this.directory = directory;
  }

  pathFor(...segments) {
    return path.join(this.directory, ...segments);
  }

  list(...segments) {
    return fs.readdirSync(this.pathFor(...segments));
  }

  readText(...segments) {
    return fs.readFileSync(this.pathFor(...segments), "utf8");
  }

  readJsonOrEmpty(...segments) {
    const filePath = this.pathFor(...segments);

    if (!fs.existsSync(filePath)) {
      return {};
    }

    const contents = fs.readFileSync(filePath, "utf8");

    return JSON.parse(contents);
  }

  copyFrom(source, relativeDestination) {
    const destination = this.pathFor(relativeDestination);
    const destinationDirectory = path.dirname(destination);

    fs.mkdirSync(destinationDirectory, { recursive: true });
    fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
  }
}

export default class Day extends Directory {
  static readDirectory() {
    const [year, day] = process.argv.slice(2);

    const yearPattern = /^\d{4}$/;
    const dayPattern = /^\d{1,2}$/;

    if (!yearPattern.test(year) || !dayPattern.test(day)) {
      throw new Error("Expected a four-digit year and a numeric day as the first two arguments.");
    }

    return path.join(toolingPaths.repository, year, day);
  }

  constructor(directory = Day.readDirectory()) {
    super(directory);

    const inputsDirectory = this.pathFor(dayPaths.inputs);
    this.inputsLabel = path.relative(toolingPaths.repository, inputsDirectory);
    this.solutionPath = this.pathFor(dayPaths.solution);
  }

  copyTemplate(template, dayRelativePath) {
    const templatePath = path.join(toolingPaths.templates, template);

    this.copyFrom(templatePath, dayRelativePath);
  }

  readInput(filename) {
    return this.readText(dayPaths.inputs, filename);
  }

  hasInputsDirectory() {
    const inputsDirectory = this.pathFor(dayPaths.inputs);

    return fs.existsSync(inputsDirectory);
  }

  loadInputs(inputPattern) {
    const filenames = this.list(dayPaths.inputs)
      .filter((filename) => inputPattern.test(filename))
      .sort();

    const expectedByInput = new Map();

    return filenames.map((filename) => {
      const inputName = path.parse(filename).name;

      if (!expectedByInput.has(inputName)) {
        const answerFilename = `${inputName}.json`;
        const expected = this.readJsonOrEmpty(dayPaths.answers, answerFilename);
        expectedByInput.set(inputName, expected);
      }

      const expected = expectedByInput.get(inputName);

      return { filename, expected };
    });
  }
}

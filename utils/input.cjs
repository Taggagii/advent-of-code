const fs = require("node:fs");
const path = require("node:path");
const { fileURLToPath } = require("node:url");

const readInput = (solutionLocation) => {
  const solutionPath = solutionLocation.startsWith("file:")
    ? fileURLToPath(solutionLocation)
    : solutionLocation;
  return fs.readFileSync(path.join(path.dirname(solutionPath), "inputs", process.argv[2]), "utf8");
};

module.exports = { readInput };

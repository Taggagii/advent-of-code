const { execFileSync } = require("node:child_process");
const { readdirSync } = require("node:fs");
const { join, resolve } = require("node:path");
const { performance } = require("node:perf_hooks");

const SOLUTION_FILE_NAME = "solution.js";

const [year, day, pattern] = process.argv.slice(2);
const inputPattern = new RegExp(pattern.toString());

const dayDirectory = resolve(__dirname, "..", year, day);
const inputDirectory = join(dayDirectory, "inputs");

const inputFiles = readdirSync(inputDirectory);
const matchingFiles = inputFiles.filter((filename) => inputPattern.test(filename));
matchingFiles.sort();

matchingFiles.forEach((filename) => {
  const divider = "-".repeat(process.stdout.columns);

  console.log();
  console.log(divider);
  console.log(`=== ${year}/${day}/inputs/${filename} ===`);

  const startTime = performance.now();
  execFileSync(process.execPath, [SOLUTION_FILE_NAME, filename], {
    cwd: dayDirectory,
    stdio: "inherit",
  });

  const elapsedMs = performance.now() - startTime;
  console.log(`Elapsed: ${elapsedMs.toFixed(2)} ms`);
  console.log(divider);
});

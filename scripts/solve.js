import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { performance } from "node:perf_hooks";

const SOLUTION_FILE_NAME = "solution.js";

const [year, day, pattern, ...options] = process.argv.slice(2);
const [flag, part] = options;

if (year === undefined || day === undefined || pattern === undefined ||
    (options.length !== 0 &&
      (options.length !== 2 || flag !== "--part" || !["1", "2"].includes(part)))) {
  console.error("Usage: npm run solve -- <year> <day> <input-regex> [--part 1|2]");
  process.exit(1);
}

const inputPattern = new RegExp(pattern);
const partArgs = part === undefined ? [] : [part];

const dayDirectory = resolve(import.meta.dirname, "..", year, day);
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
  execFileSync(process.execPath, [SOLUTION_FILE_NAME, filename, ...partArgs], {
    cwd: dayDirectory,
    stdio: "inherit",
  });

  const elapsedMs = performance.now() - startTime;
  console.log(`Elapsed: ${elapsedMs.toFixed(2)} ms`);
  console.log(divider);
});

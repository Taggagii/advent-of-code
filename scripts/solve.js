import { fork } from "node:child_process";
import { once } from "node:events";
import { readdirSync, readFileSync } from "node:fs";
import { join, parse, resolve } from "node:path";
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

function readExpectedAnswers(filename) {
  const path = join(dayDirectory, "answers", `${parse(filename).name}.json`);
  let answers;
  try {
    answers = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw new Error(`Could not read answers from ${path}`, { cause: error });
  }

  if (!answers || typeof answers !== "object" || Array.isArray(answers) ||
      Object.entries(answers).some(([part, value]) =>
        !["1", "2"].includes(part) || (typeof value !== "string" && !Number.isFinite(value)))) {
    throw new Error(`Invalid answers in ${path}: expected part keys "1" or "2" with string or number values`);
  }

  return answers;
}

const inputFiles = readdirSync(inputDirectory);
const matchingFiles = inputFiles.filter((filename) => inputPattern.test(filename));
matchingFiles.sort();

const timings = [];
for (const filename of matchingFiles) {
  const expected = readExpectedAnswers(filename);
  const divider = "-".repeat(process.stdout.columns);

  console.log();
  console.log(divider);
  console.log(`=== ${year}/${day}/inputs/${filename} ===`);

  const results = [];
  const startTime = performance.now();
  const child = fork(join(dayDirectory, SOLUTION_FILE_NAME), [filename, ...partArgs], {
    cwd: dayDirectory,
    execArgv: [],
    stdio: ["inherit", "inherit", "inherit", "ipc"],
  });
  child.on("message", (result) => results.push(result));
  const [code, signal] = await once(child, "close");

  const elapsedMs = performance.now() - startTime;
  if (code !== 0) {
    throw new Error(`Solution failed for ${filename} (${signal ?? `exit code ${code}`})`);
  }
  if (results.length === 0 && Object.keys(expected).length > 0) {
    throw new Error(`Solution did not report any parts for ${filename}; use runParts to return answers`);
  }

  console.log(`Elapsed: ${elapsedMs.toFixed(2)} ms`);
  console.log(divider);
  timings.push({ filename, elapsedMs, expected, results });
}

const totalElapsedMs = timings.reduce((total, { elapsedMs }) => total + elapsedMs, 0);
const average = timings.length ? `${(totalElapsedMs / timings.length).toFixed(2)} ms` : "n/a";

console.log("\nTiming report:");
for (const { filename, elapsedMs, expected, results } of timings) {
  const checks = results.map(({ part, answer }) => {
    if (!Object.hasOwn(expected, part)) return `Part ${part}: UNCHECKED`;
    if (answer === expected[part]) return `Part ${part}: PASS`;

    process.exitCode = 1;
    return `Part ${part}: FAIL (expected ${JSON.stringify(expected[part])}, got ${JSON.stringify(answer) ?? "no answer"})`;
  });
  console.log([`${filename}: ${elapsedMs.toFixed(2)} ms`, ...checks].join(" | "));
}
console.log(`Total elapsed: ${totalElapsedMs.toFixed(2)} ms`);
console.log(`Average elapsed: ${average}`);

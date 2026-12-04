import { fork, spawn } from "node:child_process";
import { once } from "node:events";
import { readdirSync, readFileSync } from "node:fs";
import { join, parse, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { parseArgs } from "node:util";

const SOLUTION_FILE_NAME = "solution.js";

const args = process.env.AOC_SOLVE_ARGS ? JSON.parse(process.env.AOC_SOLVE_ARGS) : process.argv.slice(2);
const [year, day, pattern, ...options] = args;
const { values: { part, watch } } = parseArgs({
  args: options,
  options: { part: { type: "string" }, watch: { type: "boolean" } },
});

if (year === undefined || day === undefined || pattern === undefined ||
    (part !== undefined && !["1", "2"].includes(part))) {
  console.error("Usage: npm run solve -- <year> <day> <input-regex> [--part 1|2] [--watch]");
  process.exit(1);
}

const inputPattern = new RegExp(pattern);
const partArgs = part === undefined ? [] : [part];

const dayDirectory = resolve(import.meta.dirname, "..", year, day);
const inputDirectory = join(dayDirectory, "inputs");

if (watch) {
  const watcher = spawn("nodemon", [
    "--watch", dayDirectory,
    "--watch", resolve(import.meta.dirname, "../utils"),
    "--watch", import.meta.filename,
    "--ext", "js,txt,json",
    import.meta.filename,
  ], {
    stdio: "inherit",
    // Keep the input regex out of nodemon's command line.
    env: { ...process.env, AOC_SOLVE_ARGS: JSON.stringify(args.filter((arg, index) => index < 3 || arg !== "--watch")) },
  });
  const [code] = await once(watcher, "close");
  process.exit(code ?? 1);
}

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
        !["1", "2"].includes(part) || (value !== null && typeof value !== "string" && !Number.isFinite(value)))) {
    throw new Error(`Invalid answers in ${path}: expected part keys "1" or "2" with a string, number, or null`);
  }

  return Object.fromEntries(Object.entries(answers).filter(([, value]) => value !== null));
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

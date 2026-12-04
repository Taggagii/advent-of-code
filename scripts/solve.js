import { fork, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, parse, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { parseArgs } from "node:util";

const args = process.env.AOC_SOLVE_ARGS ? JSON.parse(process.env.AOC_SOLVE_ARGS) : process.argv.slice(2);
const [year, day, pattern, ...options] = args;
const { values: { part, watch } } = parseArgs({
  args: options,
  options: { part: { type: "string" }, watch: { type: "boolean" } },
});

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
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
}

const matchingFiles = readdirSync(inputDirectory).filter((filename) => inputPattern.test(filename)).sort();

const timings = [];
for (const filename of matchingFiles) {
  const expected = readExpectedAnswers(filename);
  const divider = "-".repeat(process.stdout.columns);

  console.log();
  console.log(divider);
  console.log(`=== ${year}/${day}/inputs/${filename} ===`);

  const results = [];
  const startTime = performance.now();
  const child = fork(join(dayDirectory, "solution.js"), [filename, ...partArgs], {
    cwd: dayDirectory,
    execArgv: [],
    stdio: ["inherit", "inherit", "inherit", "ipc"],
  });
  child.on("message", (result) => results.push(result));
  const [code] = await once(child, "close");
  if (code !== 0) process.exit(code ?? 1);

  const elapsedMs = performance.now() - startTime;
  console.log(`Elapsed: ${elapsedMs.toFixed(2)} ms`);
  console.log(divider);
  timings.push({ filename, elapsedMs, expected, results });
}

const totalElapsedMs = timings.reduce((total, { elapsedMs }) => total + elapsedMs, 0);
const average = timings.length ? `${(totalElapsedMs / timings.length).toFixed(2)} ms` : "n/a";

console.log("\nTiming report:");
for (const { filename, elapsedMs, expected, results } of timings) {
  const checks = results.map(({ part, answer }) => {
    const expectedAnswer = expected[part];
    if (expectedAnswer == null) return `Part ${part}: UNCHECKED`;
    if (answer === expectedAnswer) return `Part ${part}: PASS`;

    process.exitCode = 1;
    return `Part ${part}: FAIL (expected ${JSON.stringify(expectedAnswer)}, got ${JSON.stringify(answer) ?? "no answer"})`;
  });
  console.log([`${filename}: ${elapsedMs.toFixed(2)} ms`, ...checks].join(" | "));
}
console.log(`Total elapsed: ${totalElapsedMs.toFixed(2)} ms`);
console.log(`Average elapsed: ${average}`);

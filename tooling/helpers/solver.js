import childProcess from "node:child_process";
import events from "node:events";
import path from "node:path";
import perfHooks from "node:perf_hooks";

export default class Solver {
  constructor(day, args) {
    this.day = day;
    this.args = args;
  }

  async runInput(filename) {
    const solutionArgs = [filename];

    if (this.args.part !== undefined) {
      solutionArgs.push(this.args.part);
    }

    const startTime = perfHooks.performance.now();
    const child = childProcess.fork(this.day.solutionPath, solutionArgs, {
      cwd: this.day.directory,
      execArgv: [],
    });

    const results = [];
    child.on("message", (result) => results.push(result));

    const [exitCode] = await events.once(child, "close");

    if (exitCode !== 0) {
      process.exit(exitCode ?? 1);
    }

    const elapsedMs = perfHooks.performance.now() - startTime;

    return { elapsedMs, results };
  }

  async run() {
    const inputs = this.day.loadInputs(this.args.inputPattern);
    const divider = "-".repeat(process.stdout.columns);

    return inputs.reduce(async (previousRuns, input) => {
      const { filename, expected } = input;
      const runs = await previousRuns;

      const inputLabel = path.join(this.day.inputsLabel, filename);
      console.log(`\n${divider}\n=== ${inputLabel} ===`);

      const { elapsedMs, results } = await this.runInput(filename);

      console.log(`Elapsed: ${elapsedMs.toFixed(2)} ms\n${divider}`);

      runs.push({ filename, elapsedMs, expected, results });
      return runs;
    }, Promise.resolve([]));
  }
}

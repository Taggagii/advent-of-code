import util from "node:util";

import Day from "#tooling/helpers/day";
import Solver from "#tooling/helpers/solver";
import TimingReport from "#tooling/helpers/timingReport";

const [pattern, ...flags] = process.argv.slice(4);

const options = { part: { type: "string" } };
const { values } = util.parseArgs({ args: flags, options });

const args = { inputPattern: new RegExp(pattern), part: values.part };

const puzzleDay = new Day();

if (!puzzleDay.hasInputsDirectory()) {
  console.error(`Missing ${puzzleDay.inputsLabel}. Create an input with npm run new-input -- <year> <day> <name>.`);
  process.exit(1);
}

const solver = new Solver(puzzleDay, args);

const runs = await solver.run();
const report = new TimingReport(runs);

process.exitCode = report.print();

import { constants, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [year, day] = process.argv.slice(2);
const directory = join(import.meta.dirname, "..", year, day);
const template = join(import.meta.dirname, "templates", "solution");

mkdirSync(directory, { recursive: true });
for (const filename of ["partOne.js", "partTwo.js", "solution.js"]) {
  copyFileSync(join(template, filename), join(directory, filename), constants.COPYFILE_EXCL);
}

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [year, day, filename] = process.argv.slice(2);
const name = filename.replace(/\.txt$/, "");
const directory = join(import.meta.dirname, "..", year, day);

mkdirSync(join(directory, "inputs"), { recursive: true });
writeFileSync(join(directory, "inputs", `${name}.txt`), "", { flag: "wx" });

mkdirSync(join(directory, "answers"), { recursive: true });
writeFileSync(join(directory, "answers", `${name}.json`), '{\n  "1": null,\n  "2": null\n}\n', { flag: "wx" });

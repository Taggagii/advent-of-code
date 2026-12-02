import { readFileSync } from "node:fs";
import { join } from "node:path";

export const readInput = (solutionDirectory) => {
  const inputPath = join(solutionDirectory, "inputs", process.argv[2]);
  return readFileSync(inputPath, "utf8");
};

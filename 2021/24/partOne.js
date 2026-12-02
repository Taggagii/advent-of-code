const { readInput } = require("../../utils/input.cjs");
const monad = require("./1/wrappers/monad.js");

monad(readInput(__filename).trim().split(/\r?\n/));



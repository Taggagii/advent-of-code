const { readInput } = require("../../utils/input.cjs");
const monad = require("./2/wrappers/monad.js");

monad(readInput(__filename).trim().split(/\r?\n/));



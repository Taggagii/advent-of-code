class ALU {
  constructor(program) {
    this.program = program;
    this.states = [];
    this.dead = new Set();
    this.lineNumber = -1;
    this.index = 0;
    this.numSoFar = '';
    this.vars = {
      'w': 0,
      'x': 0,
      'y': 0,
      'z': 0,
    };
    this.iterateState();
  }
  
  value = (char) => {
    if (Object.prototype.hasOwnProperty.call(this.vars, char)) {
      return this.vars[char];
    }

    return Number(char);
  }

  key = () => {
    return [this.vars.w, this.vars.x, this.vars.y, this.vars.z, this.lineNumber].join(',')
  }

  run = (exitCondition) => {
    let count = 0
    while (this.states.length > 0) {
      count++;
      this.popState();
	//      if (count % 10000 === 0) {
	// console.log(this.numSoFar, this.states.length)
	//      }

      const done = this.iterateState();
      if (done && exitCondition(this)) return;
    }
  }

  iterateState = () => {
    while (this.lineNumber < this.program.length - 1 && !this.step()) {}
    return this.lineNumber >= this.program.length - 1;
  }

  popState = () => {
    const state = this.states.pop();
    this.vars = { ...state.vars };
    this.index = state.index;
    this.lineNumber = state.lineNumber;
    this.numSoFar = state.numSoFar;
  }

  addBranchingStates = (variableName) => {
    const key = this.key()
    if (this.dead.has(key)) {
      return;
    }

    this.dead.add(key);

    for (let i = 1; i < 10; ++i) {
      this.states.push({
	vars: { ...this.vars, [variableName]: i },
	lineNumber: this.lineNumber,
	index: this.index + 1,
	numSoFar: this.numSoFar + i,
      });
    }
  }

  step = () => {
    const [instruction, a, b] = this.program[++this.lineNumber].split(' ');
    // console.log(instruction, a, b ?? ' ', this.vars, this.numbers.slice(this.index));

    switch (instruction) {
      case "inp":
	this.addBranchingStates(a);
	return true;
	break;
      case "add":
	this.vars[a] = this.vars[a] + this.value(b);
	break;
      case "mul":
	this.vars[a] = this.vars[a] * this.value(b)
	break;
      case "div":
	this.vars[a] = Math.floor(this.vars[a] / this.value(b));
	break;
      case "mod":
	this.vars[a] = this.vars[a] % this.value(b);
	break;
      case "eql":
	this.vars[a] = Number(this.vars[a] === this.value(b));
	break;
    }
  }
}

module.exports = ALU;


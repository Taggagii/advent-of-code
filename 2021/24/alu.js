class ALU {
  constructor() {
    this.vars = {
      'w': 0,
      'x': 0,
      'y': 0,
      'z': 0,
    };
  }

  step = (line, value) => {
    const [instruction, a, b] = line.split(' ');
    switch (instruction) {
      case "inp":
	this.vars[a] = value;
	this[a] = value;
	break
      case "add":
	this.vars[a] = this.vars[a] + this.vars[b];
	break;
      case "mul":
	this.vars[a] = this.vars[a] * this.vars[b];
	break;
      case "div":
	this.vars[a] = Math.floor(this.vars[a] / this.vars[b]);
	break;
      case "mod":
	this.vars[a] = this.vars[a] % this.vars[b];
	break;
      case "eql":
	this.vars[a] = Number(this.vars[a] === this.vars[b]);
	break;
    }
  }
}

class ALU {
  constructor(numbers) {
    this.index = 0;
    this.numbers = numbers;
    this.vars = {
      'w': 0,
      'x': 0,
      'y': 0,
      'z': 0,
    };
  }
  
  value = (char) => {
    if (Object.prototype.hasOwnProperty.call(this.vars, char)) {
      return this.vars[char];
    }

    return char;
  }

  step = (line, value) => {
    const [instruction, a, b] = line.split(' ');
    // console.log({instruction, a, b}, this.vars[a], this.vars[b])
    switch (instruction) {
      case "inp":
	this.vars[a] = this.numbers[this.index++];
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


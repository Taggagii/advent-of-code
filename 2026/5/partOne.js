const replaceDigits = (number, A, B) => {
  if (number === A) {
    return B
  }
  const diff = B - A;
  let temp = number;

  let place = 1;
  while (temp > 0) {
    if (temp % 10 === A) {
      number += diff * place;
    }
    place *= 10;
    temp = Math.floor(temp / 10);
  }

  // const truth = Number(number.toString().replaceAll(String(A), String(B))); // slower
  //
  // if (number !== truth) {
  //   console.log(`While replacing ${A} with ${B} we got ${number} instead of ${truth}`);
  //   throw new Error("issue")
  // }

  return number
}

const toOct = (x) => {
  let total = 0;
  let place = 1;
  while (x > 0) {
    total += place * (x & 0b111);
    place *= 10;
    x >>= 3;
  }

  return total;
}

const frontierWithMaxFunctionCalls = (functions, maxOperations) => {
  const LOG = false
  let frontier = [0];
  const allNumbers = new Set(frontier);

  for (let operations = 0; operations < maxOperations; ++operations) {
    const n = frontier.length;
    LOG && console.log("FRONTIER STEP", operations)
    LOG && console.log("current ->", frontier, "everything ->", [...allNumbers].sort((a, b) => a - b))

    for (let i = 0; i < n; ++i) {
      const front = frontier.shift();
      // console.log(front)

      for (let f = 0; f < functions.length; ++f) {
        // console.log(front, input[f])
        const result = functions[f](front);
        // console.log('result', result)
        if (!allNumbers.has(result)) {
          frontier.push(result);
          allNumbers.add(result);
        }
      }
    }
  }

  LOG && console.log([...allNumbers].sort((a, b) => a - b));

  return [...allNumbers].reduce((sum, cur) => sum + cur, 0);
}

export const functionParser = (input) => {
  const functions = input.map((command) => {
    const commandMatcher = new RegExp([
      "\\[",
      "(?<A>\\d+)?",
      "(?<op>(?:\\*|->|/|oct|bksp))?",
      "(?<B>\\d+)?",
      "\\]"
    ].join(''));

    const {A, op, B} = command.match(commandMatcher).groups;

    switch (op) {
      case '*': 
        return (x) => x * Number(B)
      case '/': 
        return (x) => Math.floor(x / Number(B))
      case '->': 
        return (x) => replaceDigits(x, Number(A), Number(B));
      case 'oct': 
        return toOct
      case 'bksp':
        return (x) => Math.floor(x / 10);
      case undefined:
        return (x) => (x * 10) + Number(A);
    }

    console.log('.'.repeat(process.stdout.columns))
    console.log(command)
    console.log({A, op, B})
    throw new Error("You missed a function ^");
  });

  return functions;
};

export const partOne = (input) => {
  const functions = functionParser(input);

  const count = frontierWithMaxFunctionCalls(functions, 3);
  console.log('count:', count);

  return count
};

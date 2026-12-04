export const countInstructionsToRepair = (barcode) => {
  let LOG = false

  for (let size = 1; size < barcode.length; ++size) {
    LOG && console.log('attempting size', size)

    const pattern = Array.from({length: size}).fill(0);
    let passed = true;

    for (let i = 0; i < barcode.length; ++i) {
      const patternIndex = (i % size);
      LOG && console.log(barcode)
      LOG && console.log(pattern.join('').repeat(Math.ceil(barcode.length / size)))
      LOG && console.log(`${' '.repeat(i)}^`)
      LOG && console.log()

      // LOG && console.log(`p: ${pattern[patternIndex]} l: ${barcode[i]}`)

      if (!pattern[patternIndex] && barcode[i] !== '?') {
        // hardset that pattern index
        pattern[patternIndex] = barcode[i];
      } else if (pattern[patternIndex] && barcode[i] !== '?' && pattern[patternIndex] !== barcode[i]) {
        LOG && console.log('failure on size', size)
        passed = false;
        break;
      }
    }

    LOG && console.log(size)

    if (passed) return size;
  }
};

export const partOne = (input) => {
  const final = input.reduce((totalInstructions, barcode) => {
    return totalInstructions + countInstructionsToRepair(barcode);
  }, 0);

  console.log(final);
  
  return final;
};

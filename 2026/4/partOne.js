const countInstructionsToRepairOld = (barcode) => {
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

  return barcode.length
};

const countInstructionsToRepairNew = (barcode) => {
  // const actual = countInstructionsToRepair(barcode); // todo : remove this
  const actual = 0;
  const LOG = false;
  LOG && console.log('----')

  const letterMapping = new Map();

  barcode.split('').forEach((letter, index) => {
    if (letter === "?") return;

    if (!letterMapping.has(letter)) {
      letterMapping.set(letter, []);
    }

    letterMapping.get(letter).push(index);
  });

  const letterArrays = [...letterMapping.values()]

  let prediction = 0;

  if (letterMapping.size === 0) {
    prediction = 1
  } else {
    LOG && console.log("doing thing for", barcode, "and", letterArrays)
    let mod = 1;
    for (; mod <= barcode.length; ++mod) { 
      LOG && console.log("trying mod value", mod, "of", barcode.length)
      let moddedValuesPrevious = new Set();
      let bad = false

      for (let i = 0; i < letterArrays.length; ++i) {
        const moddedValuesCurrent = new Set();
        for (let ii = 0; ii < letterArrays[i].length; ++ii) {
          const modded = letterArrays[i][ii] % mod;
          LOG && console.log("in", letterArrays[i], "checking element", letterArrays[i][ii], "%", mod, "=", modded, "with previous", moddedValuesPrevious, "and current", moddedValuesCurrent)

          if (moddedValuesPrevious.has(modded)) {
            LOG && console.log("Already seen modded value", modded, "in", moddedValuesPrevious)
            bad = true;
            break
          }
          moddedValuesCurrent.add(modded)
        }
        if (bad) {
          break;
        }

        moddedValuesPrevious = moddedValuesPrevious.union(moddedValuesCurrent)
      }

      if (!bad) {
        LOG && console.log("found mod value", mod)
        break;
      }
    }

    prediction = mod;

  }

  if (actual !== prediction) {
    LOG && console.log('='.repeat(process.stdout.columns))
    LOG && console.log("FAILURE: DOESN'T MATCH")
    LOG && console.log(barcode)
    LOG && console.log(letterMapping);
    // LOG && console.log(mods);
    LOG && console.log("actual:", actual);
    LOG && console.log("prediction:", prediction)
  }

  return prediction;

};

export const countInstructionsToRepair = countInstructionsToRepairOld; // old is faster than the new one

export const partOne = (input) => {
  const final = input.reduce((totalInstructions, barcode) => {
    return totalInstructions + countInstructionsToRepair(barcode);
  }, 0);

    console.log(final);
  
  return final;
};

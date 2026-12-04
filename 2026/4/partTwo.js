import { countInstructionsToRepair } from './partOne.js';

export const partTwo = (input) => {
  const barcode = input.join('')
  const answer = countInstructionsToRepair(barcode);

  console.log(answer)
  return answer;
};

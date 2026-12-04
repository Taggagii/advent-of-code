import { pack } from "./utils.js";

export const partOne = (input, n, m) => {
  let count = 0;
  const locations = new Set();

  input.forEach((row, y) => {
    const inRows = [];
    row.split('').forEach((column, x) => {
      if (column === '#') {
        inRows.forEach((inRow) => {
          const distance = (x - inRow);
          
          if (locations.has(pack(x, y - distance)) && locations.has(pack(inRow, y - distance))) {
            count += 1;
          }
        });
        
        locations.add(pack(x, y))
        inRows.push(x);
      }
    });
  });

  return count;

};

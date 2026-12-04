import { pack, unpack } from "./utils.js";

export const partTwo = (input, n, m) => {
  let count = 0;
  const locations = new Set();
  console.log(input.join('\n'))

  input.forEach((row, y) => {
    row.split('').forEach((column, x) => {
      if (column === '#') {
        console.log('CURRENT:', {x, y})
        locations.forEach((inGrid) => {
          const [bx, by] = unpack(inGrid); // maybe make this not happen so often?
          console.log('checking', {bx, by})

          const my = (by - y);
          const mx = (bx - x);

          console.log({run: mx, rise: my})

          const corner3 = [x + mx + my, y + my - mx]
          const corner4 = [x + my, y + (2 * my) - mx]
          console.log('checking corners', corner3, corner4);

          if (locations.has(pack(...corner3)) && locations.has(pack(...corner4))) {
            console.log('yes')
            count += 1;
          } else {
            console.log('no')
          }
          console.log()
        });
        
        locations.add(pack(x, y))
      }
    });
  });

  return count;
};

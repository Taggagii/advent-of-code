import { pack, unpack } from "./utils.js";

export const partTwo = (input, n, m) => {
  let count = 0;
  const locations = new Set();
  const LOG = false;
  LOG && console.log(input.map((row) => row.split('').join(' ')).join('\n'))

  input.forEach((row, y) => {
    row.split('').forEach((column, x) => {
      if (column === '#') {
        locations.forEach((inGrid) => {
          const [bx, by] = unpack(inGrid); // maybe make this not happen so often?

          const vector = [bx - x, by - y];
          const center = [(bx + x) / 2, (by + y) / 2];
          const normalOne = [-vector[1], vector[0]];
          const normalTwo = [vector[1], -vector[0]];
          const corner3 = [center[0] + 0.5 * normalOne[0], center[1] + 0.5 * normalOne[1]];
          const corner4 = [center[0] + 0.5 * normalTwo[0], center[1] + 0.5 * normalTwo[1]];
          const invalid = [...corner3, ...corner4].filter((value) => value < 0 || !Number.isInteger(value));
          if (invalid.length > 0) {
            return
          }

          const minY = Math.min(y, by, corner3[1], corner4[1])
          const maxY = Math.max(y, by, corner3[1], corner4[1])
          const minX = Math.min(x, bx, corner3[0], corner4[0])
          const maxX = Math.max(x, bx, corner3[0], corner4[0])
          const printer = input.slice(minY, maxY).map((thing) => thing.slice(minX, maxX))

          if (locations.has(pack(...corner3)) && locations.has(pack(...corner4))) {
            LOG && console.log(x, y, '->', bx, by)
            LOG && console.log({
              vector,
              center, 
              normalOne,
              normalTwo,
              corner3, 
              corner4
            })
            LOG && console.log(printer.join('\n'))
            LOG && console.log('yes')
            count += 1;
          } else {
            // LOG && console.log('no')
          }
          LOG && console.log()
        });
        
        locations.add(pack(x, y))
      }
    });
  });

  // console.log(count)
  return count;
};

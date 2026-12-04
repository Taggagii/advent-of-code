export const pack = (x, y) => {
  // return (x << 16 | y);
  return `${x} ${y}`;
};

export const unpack = (packed) => {
  // return [packed >> 16, (packed << 16) >> 16];
  return packed.split(' ').map(Number);
}

export const countBoxes = (input) => {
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

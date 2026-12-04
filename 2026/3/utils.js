export const pack = (x, y) => {
  // return (x << 16 | y);
  return `${x} ${y}`;
};

export const unpack = (packed) => {
  // return [packed >> 16, (packed << 16) >> 16];
  return packed.split(' ').map(Number);
}


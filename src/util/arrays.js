/**
 * Returns an array of numbers from `start` to `end` (exclusive).
 * If `start` is omitted, it defaults to 0.
 * @param {number} start (default: 0)
 * @param {number} end (exclusive)
 * @returns {number[]}
 */
export const range = (end, start = 0) => {
  const result = [];
  for (let i = start; i < end; i++) {
    result.push(i);
  }
  return result;
};

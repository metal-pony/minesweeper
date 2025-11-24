import { range } from '../../src/util/arrays.js';

describe('range', () => {
  describe('when start is omitted', () => {
    test('creates an array starting at 0', () => {
      expect(range(5)).toEqual([0, 1, 2, 3, 4]);
    });
  });

  describe('when start is included', () => {
    test('creates an array from start to end', () => {
      expect(range(5, 0)).toEqual([0, 1, 2, 3, 4]);
      expect(range(5, 2)).toEqual([2, 3, 4]);
    });
  });
});

import { computeMatches, calculateMatchScore } from './MatchDonations';

const org = { id: 'o1', district: 'North', donationRequest: ['Clothing', 'food'] };

test('prefers a donation from the same district', () => {
  const donations = [
    { id: 'd1', category: 'clothing', district: 'South' },
    { id: 'd2', category: 'Clothing', district: 'north' },
  ];
  const [result] = computeMatches([org], donations);
  expect(result.matches).toHaveLength(1);
  expect(result.matches[0].donor.id).toBe('d2');
});

test('keeps a category match even with score 0 (different district)', () => {
  const [result] = computeMatches([org], [{ id: 'd1', category: 'FOOD', district: 'South' }]);
  expect(result.matches.map((m) => m.donor.id)).toEqual(['d1']);
});

test('one best match per requested category', () => {
  const donations = [
    { id: 'd1', category: 'clothing', district: 'North' },
    { id: 'd2', category: 'food', district: 'North' },
    { id: 'd3', category: 'toys', district: 'North' },
  ];
  const [result] = computeMatches([org], donations);
  expect(result.matches.map((m) => m.donor.id).sort()).toEqual(['d1', 'd2']);
  expect(result.bestMatch).toBe(result.matches);
});

test('does not crash on missing fields', () => {
  expect(() =>
    computeMatches([{ id: 'o2' }, org], [{ id: 'd1' }, { id: 'd2', category: null }])
  ).not.toThrow();
});

test('score', () => {
  expect(calculateMatchScore(org, { district: 'NORTH' })).toBe(10);
  expect(calculateMatchScore({}, { district: undefined })).toBe(0);
});

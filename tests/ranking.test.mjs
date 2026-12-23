import test from 'node:test';
import assert from 'node:assert/strict';
import { isLevel, LEVEL_META, rankTeachers, SEED_TEACHERS } from '../src/lib/data.ts';

const now = Date.parse('2026-12-23T12:00:00Z');
const base = SEED_TEACHERS[0];
const teacher = (id, level, until, rating) => ({
  ...base, id, level, boostedUntil: until, rating,
});
const active = '2026-12-24T12:00:00Z';
const expired = '2026-12-23T12:00:00Z';

test('every education category is separate and invalid categories are rejected', () => {
  assert.deepEqual(Object.keys(LEVEL_META), [
    'nursery', 'primary', 'secondary', 'technical', 'vocational', 'tertiary', 'university',
  ]);
  assert.equal(isLevel('technical'), true);
  assert.equal(isLevel('unknown'), false);
  assert.equal(isLevel(null), false);
});

test('active boosts lead every sort and expired boosts lose priority', () => {
  const list = [
    teacher('ordinary', 'primary', null, 5),
    teacher('expired', 'primary', expired, 4.9),
    teacher('active', 'primary', active, 1),
  ];
  for (const sort of ['rank', 'rating', 'experience', 'reviews', 'newest']) {
    assert.equal(rankTeachers(list, sort, now)[0].id, 'active');
  }
  assert.equal(rankTeachers(list, 'rating', now)[1].id, 'ordinary');
});

test('category filtering prevents boosted profiles crossing levels', () => {
  const list = [
    teacher('primary', 'primary', null, 5),
    teacher('technical', 'technical', active, 1),
  ];
  assert.deepEqual(rankTeachers(list.filter((t) => t.level === 'primary'), 'rank', now).map((t) => t.id), ['primary']);
});

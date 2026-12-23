const test = require('node:test');
const assert = require('node:assert/strict');
const { addDays, streaks, progress } = require('../game');

const range = (from, n) => Array.from({ length: n }, (_, i) => addDays(from, i));
const streak = (days, today) => { const { current, best } = streaks(days, today); return [current, best]; };

test('les jours se suivent par-dessus les mois, les années et les changements d’heure', () => {
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
  for (const change of ['2026-03-29', '2026-10-25']) assert.equal(addDays(addDays(change, -1), 2), addDays(change, 1));
});

test('une série tient tant que la journée n’est pas finie, puis tombe', () => {
  const days = range('2026-03-27', 4); // du 27 au 30 mars
  assert.deepEqual(streak(days, '2026-03-30'), [4, 4]);
  assert.deepEqual(streak(days, '2026-03-31'), [4, 4]);
  assert.deepEqual(streak(days, '2026-04-01'), [0, 4]);
});

test('deux séances le même jour comptent pour un, un trou coupe la série', () => {
  assert.deepEqual(streak(['2026-05-01', '2026-05-01', '2026-05-02'], '2026-05-02'), [2, 2]);
  assert.deepEqual(streak([...range('2026-05-01', 5), ...range('2026-05-07', 2)], '2026-05-08'), [2, 5]);
  assert.deepEqual(streak([], '2026-05-08'), [0, 0]);
});

test('l’ordre des jours ne change rien', () => {
  const days = range('2026-05-01', 9);
  assert.deepEqual(streak([...days].reverse(), '2026-05-09'), [9, 9]);
});

test('XP, niveau et badges', () => {
  const at = (days, workouts, meals) => progress({ days, workouts, meals, today: '2026-06-30' });
  const start = at([], 0, 0);
  assert.deepEqual([start.xp, start.level, start.badges.filter(b => b.earned).length], [0, 1, 0]);
  assert.deepEqual([at(['2026-06-30'], 1, 8).xp, at(['2026-06-30'], 1, 8).level], [100, 2]);
  const week = at(range('2026-06-24', 7), 10, 0);
  assert.equal(week.xp, 10 * 20 + 50);
  assert.deepEqual(week.badges.filter(b => b.earned).map(b => b.id), ['first-workout', 'ten-workouts', 'week-streak']);
  assert.equal(at(range('2026-06-25', 6), 6, 0).xp, 120);
  assert.deepEqual(at([], 60, 0).badges[2], { id: 'fifty-workouts', goal: 50, value: 50, earned: true });
});

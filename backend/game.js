// Les règles du jeu. Tout se déduit de l'historique : aucun compteur n'est
// enregistré à part, donc supprimer une séance reprend aussi ses points.
const XP = { workout: 20, meal: 10, weekStreak: 50 };
const XP_PER_LEVEL = 100;

const BADGES = [
  { id: 'first-workout', counts: 'workouts', goal: 1 },
  { id: 'ten-workouts', counts: 'workouts', goal: 10 },
  { id: 'fifty-workouts', counts: 'workouts', goal: 50 },
  { id: 'week-streak', counts: 'bestStreak', goal: 7 },
];

const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// Une série compte les jours de suite avec au moins une séance.
function streaks(days, today) {
  const active = new Set(days);
  let best = 0, run = 0, last = null;
  for (const day of [...active].sort()) {
    run = last && addDays(last, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    last = day;
  }
  // Rien aujourd'hui ? La série d'hier tient encore : la journée n'est pas finie.
  let current = 0;
  for (let day = active.has(today) ? today : addDays(today, -1); active.has(day); day = addDays(day, -1)) current++;
  return { current, best, activeToday: active.has(today) };
}

// days : les jours (AAAA-MM-JJ) où il y a eu au moins une séance.
function progress({ days, workouts, meals, today }) {
  const { current, best, activeToday } = streaks(days, today);
  const xp = workouts * XP.workout + meals * XP.meal + (best >= 7 ? XP.weekStreak : 0);
  const counts = { workouts, bestStreak: best };
  return {
    xp,
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    xpInLevel: xp % XP_PER_LEVEL,
    streak: current,
    bestStreak: best,
    activeToday,
    workouts,
    meals,
    badges: BADGES.map(b => ({ id: b.id, goal: b.goal, value: Math.min(counts[b.counts], b.goal), earned: counts[b.counts] >= b.goal })),
  };
}

module.exports = { XP, XP_PER_LEVEL, BADGES, addDays, streaks, progress };

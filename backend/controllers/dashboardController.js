const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const { addDays } = require('../game');

// Les sept derniers jours, aujourd'hui compris.
exports.week = async (req, res) => {
  const days = Array.from({ length: 7 }, (_, i) => addDays(req.today, i - 6));
  const match = { $match: { user: req.user._id, day: { $gte: days[0], $lte: days[6] } } };
  const [workouts, meals] = await Promise.all([
    Workout.aggregate([match, { $group: { _id: '$day', workouts: { $sum: 1 }, minutes: { $sum: '$duration' }, burned: { $sum: '$caloriesBurned' } } }]),
    Meal.aggregate([match, { $group: { _id: '$day', eaten: { $sum: '$calories' } } }]),
  ]);
  const byDay = rows => new Map(rows.map(({ _id, ...row }) => [_id, row]));
  const [w, m] = [byDay(workouts), byDay(meals)];
  res.json({ days: days.map(day => ({ day, workouts: 0, minutes: 0, burned: 0, eaten: 0, ...w.get(day), ...m.get(day) })) });
};

const Workout = require('./models/Workout');
const Meal = require('./models/Meal');
const game = require('./game');

// Relit l'historique d'une personne et en tire son niveau, sa série et ses badges.
module.exports = async (user, today) => {
  const [days, [totals], meals] = await Promise.all([
    Workout.distinct('day', { user: user._id }),
    Workout.aggregate([
      { $match: { user: user._id } },
      { $group: { _id: null, workouts: { $sum: 1 }, minutes: { $sum: '$duration' }, burned: { $sum: '$caloriesBurned' } } },
    ]),
    Meal.countDocuments({ user: user._id }),
  ]);
  const { workouts = 0, minutes = 0, burned = 0 } = totals || {};
  return { ...game.progress({ days, workouts, meals, today }), minutes, burned };
};

const mongoose = require('mongoose');
const User = require('./models/User');
const Workout = require('./models/Workout');
const Meal = require('./models/Meal');

module.exports = async uri => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await Promise.all([User.init(), Workout.init(), Meal.init()]);
  // Les données de la première version n'avaient qu'une heure : on en tire le jour.
  const day = { $dateToString: { date: '$date', format: '%Y-%m-%d', timezone: 'Europe/Paris' } };
  for (const model of [Workout, Meal]) await model.collection.updateMany({ day: { $exists: false }, date: { $type: 'date' } }, [{ $set: { day } }]);
};

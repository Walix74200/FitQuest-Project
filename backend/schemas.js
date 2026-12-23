const Joi = require('joi');
const exercises = require('./data/exercises');

// Tout ce qui arrive du navigateur passe par ici. Un objet à la place d'un
// texte, comme { "$gt": "" }, est refusé avant d'atteindre la base.
const text = max => Joi.string().trim().min(1).max(max);
const number = max => Joi.number().integer().min(0).max(max);
const day = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((value, helpers) => {
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(+date) && date.toISOString().startsWith(value) ? value : helpers.error('any.invalid');
});
const pastDay = day.custom((value, helpers) => (value <= helpers.prefs.context.today ? value : helpers.error('any.invalid')));
const username = Joi.string().trim().min(3).max(30);
// bcrypt ignore ce qui dépasse 72 octets.
const newPassword = Joi.string().min(8).max(72, 'utf8');
const page = Joi.number().integer().min(1).max(10000).default(1);

module.exports = {
  register: Joi.object({ username: username.required(), email: Joi.string().trim().lowercase().email({ tlds: false }).max(200).required(), password: newPassword.required() }),
  login: Joi.object({ email: Joi.string().trim().lowercase().max(200).required(), password: Joi.string().max(200).required() }),
  username: Joi.object({ username: username.required() }),
  password: Joi.object({ currentPassword: Joi.string().max(200).required(), newPassword: newPassword.required() }),
  calorieGoal: Joi.object({ calorieGoal: Joi.number().integer().min(500).max(10000).required() }),
  deleteAccount: Joi.object({ password: Joi.string().max(200).required() }),
  workout: Joi.object({
    name: text(80).required(),
    type: Joi.string().valid('cardio', 'strength', 'yoga', 'other').required(),
    day: pastDay.required(),
    duration: number(1440).min(1).required(),
    caloriesBurned: number(10000).empty('').default(0),
    exercises: Joi.array().max(30).default([]).items(Joi.object({
      exercise: Joi.string().valid(...exercises.map(e => e.id)).required(),
      sets: number(50).min(1).required(),
      reps: number(1000).min(1).required(),
    })),
  }),
  workoutFilters: Joi.object({ type: Joi.string().valid('cardio', 'strength', 'yoga', 'other'), from: day, to: day, search: Joi.string().trim().allow('').max(80), page }),
  meal: Joi.object({
    name: text(80).required(),
    mealType: Joi.string().valid('breakfast', 'lunch', 'dinner', 'snack').required(),
    day: pastDay.required(),
    calories: number(10000).required(),
    protein: number(1000).empty('').default(0),
    carbs: number(1000).empty('').default(0),
  }),
  mealDay: Joi.object({ day: day.required() }),
  page: Joi.object({ page }),
};

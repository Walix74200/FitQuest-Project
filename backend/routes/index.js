const express = require('express');
const { rateLimit } = require('express-rate-limit');
const auth = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const schemas = require('../schemas');
const exercises = require('../data/exercises');
const accounts = require('../controllers/authController');
const users = require('../controllers/userController');
const workouts = require('../controllers/workoutController');
const meals = require('../controllers/mealController');
const dashboard = require('../controllers/dashboardController');

module.exports = () => {
  const router = express.Router();
  // Dix mots de passe faux par quart d'heure, puis il faut attendre.
  const guessing = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: 'too-many' }),
  });

  router.post('/auth/register', validate(schemas.register), accounts.register);
  router.post('/auth/login', guessing, validate(schemas.login), accounts.login);
  router.get('/exercises', (req, res) => res.json({ exercises }));

  router.use(auth);
  router.get('/auth/me', accounts.getMe);
  router.put('/users/username', validate(schemas.username), users.update);
  router.put('/users/calorie-goal', validate(schemas.calorieGoal), users.update);
  router.put('/users/password', guessing, validate(schemas.password), users.updatePassword);
  router.delete('/users/me', guessing, validate(schemas.deleteAccount), users.deleteAccount);

  router.get('/dashboard', dashboard.week);

  router.get('/workouts', validate(schemas.workoutFilters, 'query'), workouts.list);
  router.post('/workouts', validate(schemas.workout), workouts.create);
  router.put('/workouts/:id', validate(schemas.workout), workouts.update);
  router.delete('/workouts/:id', workouts.remove);

  router.get('/meals', validate(schemas.mealDay, 'query'), meals.ofDay);
  router.get('/meals/history', validate(schemas.page, 'query'), meals.history);
  router.post('/meals', validate(schemas.meal), meals.create);
  router.delete('/meals/:id', meals.remove);
  return router;
};

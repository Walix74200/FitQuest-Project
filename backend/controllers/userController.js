const bcrypt = require('bcryptjs');
const Workout = require('../models/Workout');
const Meal = require('../models/Meal');
const { publicUser, tokenFor, COST } = require('./authController');

// Pseudo ou objectif calorique : les deux se changent de la même façon.
exports.update = async (req, res) => {
  Object.assign(req.user, req.data);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
};

exports.updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.data;
  if (!await bcrypt.compare(currentPassword, req.user.password)) return res.status(400).json({ error: 'wrong-password' });
  req.user.password = await bcrypt.hash(newPassword, COST);
  req.user.tokenVersion += 1;
  await req.user.save();
  res.json({ token: tokenFor(req.user) });
};

exports.deleteAccount = async (req, res) => {
  if (!await bcrypt.compare(req.data.password, req.user.password)) return res.status(400).json({ error: 'wrong-password' });
  await Promise.all([Workout.deleteMany({ user: req.user._id }), Meal.deleteMany({ user: req.user._id })]);
  await req.user.deleteOne();
  res.status(204).end();
};

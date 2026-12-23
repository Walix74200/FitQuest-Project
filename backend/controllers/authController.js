const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const progressOf = require('../progress');
const { jwtSecret } = require('../config');

const COST = 12;
// Comparé quand l'adresse est inconnue, pour que la réponse prenne le même temps.
const NOBODY = bcrypt.hashSync('personne', COST);

const tokenFor = user => jwt.sign({ id: user._id, version: user.tokenVersion }, jwtSecret, { expiresIn: '7d' });
const publicUser = user => ({ username: user.username, email: user.email, calorieGoal: user.calorieGoal });
const account = async (user, today) => ({ user: publicUser(user), progress: await progressOf(user, today) });

exports.register = async (req, res) => {
  const { username, email, password } = req.data;
  const user = await User.create({ username, email, password: await bcrypt.hash(password, COST) });
  res.status(201).json({ token: tokenFor(user), ...await account(user, req.today) });
};

exports.login = async (req, res) => {
  const user = await User.findOne({ email: req.data.email });
  const matches = await bcrypt.compare(req.data.password, user?.password ?? NOBODY);
  if (!user || !matches) return res.status(400).json({ error: 'credentials' });
  res.json({ token: tokenFor(user), ...await account(user, req.today) });
};

exports.getMe = async (req, res) => res.json(await account(req.user, req.today));

exports.publicUser = publicUser;
exports.tokenFor = tokenFor;
exports.COST = COST;

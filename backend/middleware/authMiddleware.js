const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  let payload;
  try {
    payload = jwt.verify((req.get('authorization') ?? '').replace(/^Bearer /, ''), jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'session' });
  }
  const user = await User.findById(payload.id);
  if (!user || user.tokenVersion !== payload.version) return res.status(401).json({ error: 'session' });
  req.user = user;
  next();
};

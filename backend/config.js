const crypto = require('node:crypto');

// Sans clé fournie, une clé au hasard : sûre, mais un redémarrage déconnecte tout le monde.
if (!process.env.JWT_SECRET) console.warn('JWT_SECRET absent : clé provisoire, les connexions seront perdues au redémarrage.');

module.exports = {
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitquest',
  port: Number(process.env.PORT) || 5000,
};

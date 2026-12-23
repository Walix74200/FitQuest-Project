const mongoose = require('mongoose');

// Ni XP, ni niveau, ni série ici : game.js les calcule à partir de l'historique.
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  calorieGoal: { type: Number, default: 2000 },
  // Change avec le mot de passe : les anciennes connexions ne valent plus rien.
  tokenVersion: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

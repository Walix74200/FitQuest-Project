const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
  day: { type: String, required: true }, // AAAA-MM-JJ, le jour de la personne et non du serveur
  calories: { type: Number, required: true },
  protein: { type: Number, default: 0 },
  carbs: { type: Number, default: 0 },
}, { timestamps: true });
mealSchema.index({ user: 1, day: -1 });

module.exports = mongoose.model('Meal', mealSchema);

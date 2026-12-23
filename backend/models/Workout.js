const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['cardio', 'strength', 'yoga', 'other'], default: 'other' },
  day: { type: String, required: true }, // AAAA-MM-JJ, le jour de la personne et non du serveur
  duration: { type: Number, required: true }, // en minutes
  caloriesBurned: { type: Number, default: 0 },
  exercises: [{ _id: false, exercise: String, sets: Number, reps: Number }],
}, { timestamps: true });
workoutSchema.index({ user: 1, day: -1 });

module.exports = mongoose.model('Workout', workoutSchema);

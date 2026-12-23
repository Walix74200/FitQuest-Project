const { addDays } = require('../game');

// Un compte inventé, pour essayer l'application sans rien saisir.
exports.account = { username: 'Camille', email: 'camille@exemple.fr', password: 'fitquest-demo' };

const WORKOUTS = [
  { name: 'Haut du corps', type: 'strength', duration: 50, caloriesBurned: 310, exercises: [{ exercise: 'bench-press', sets: 4, reps: 8 }, { exercise: 'pull-up', sets: 3, reps: 6 }, { exercise: 'lateral-raise', sets: 3, reps: 12 }] },
  { name: 'Course au bord du lac', type: 'cardio', duration: 35, caloriesBurned: 380, exercises: [] },
  { name: 'Jambes', type: 'strength', duration: 55, caloriesBurned: 350, exercises: [{ exercise: 'squat', sets: 5, reps: 5 }, { exercise: 'lunges', sets: 3, reps: 12 }] },
  { name: 'Yoga du soir', type: 'yoga', duration: 40, caloriesBurned: 130, exercises: [] },
  { name: 'Ski de randonnée', type: 'cardio', duration: 120, caloriesBurned: 900, exercises: [] },
  { name: 'Gainage', type: 'other', duration: 20, caloriesBurned: 110, exercises: [{ exercise: 'plank', sets: 4, reps: 1 }, { exercise: 'crunch', sets: 3, reps: 20 }] },
];
const MEALS = [
  ['breakfast', [['Porridge aux myrtilles', 410, 14, 62], ['Tartines et fromage blanc', 450, 21, 58], ['Œufs brouillés et pain complet', 430, 25, 32]]],
  ['lunch', [['Riz, poulet et brocolis', 680, 46, 78], ['Pâtes à la tomate', 720, 22, 118], ['Salade de lentilles', 560, 28, 64]]],
  ['snack', [['Pomme et amandes', 210, 6, 24], ['Banane', 110, 1, 27]]],
  ['dinner', [['Soupe et omelette', 520, 31, 28], ['Saumon et patates douces', 640, 38, 52], ['Tartiflette', 860, 34, 66]]],
];
// Les jours de séance, comptés à rebours : une série en cours et une plus longue avant.
const TRAINED = [1, 2, 3, 4, 7, 9, 10, 13, 15, 16, 17, 18, 19, 20, 21, 22, 25, 27, 30, 31, 34];

exports.workouts = today => TRAINED.map((ago, i) => ({ ...WORKOUTS[i % WORKOUTS.length], day: addDays(today, -ago) }));
exports.meals = today => Array.from({ length: 21 }, (_, ago) => MEALS
  .filter(([, choices], i) => (ago === 0 ? i < 2 : (ago * 7 + i * 3) % 6 !== 0))
  .map(([mealType, choices]) => { const [name, calories, protein, carbs] = choices[ago % choices.length]; return { name, mealType, calories, protein, carbs, day: addDays(today, -ago) }; })).flat();

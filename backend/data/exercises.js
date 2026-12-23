// id, muscle, niveau, puis nom et description en français et en anglais.
const rows = [
  ['bench-press', 'chest', 'intermediate', 'Développé couché', 'Allongé sur un banc, pousse la barre vers le haut.', 'Bench press', 'Lying on a bench, push the bar up.'],
  ['push-up', 'chest', 'beginner', 'Pompes', 'En position de planche, descends puis remonte le corps.', 'Push-up', 'From a plank, lower your body and push back up.'],
  ['incline-bench-press', 'chest', 'intermediate', 'Développé incliné', 'Sur un banc incliné, cible le haut des pectoraux.', 'Incline bench press', 'On an inclined bench, targets the upper chest.'],
  ['chest-fly', 'chest', 'beginner', 'Écarté couché', 'Avec des haltères, ouvre les bras en arc de cercle.', 'Chest fly', 'With dumbbells, open your arms in a wide arc.'],
  ['dips', 'chest', 'intermediate', 'Dips', 'Entre deux barres parallèles, descends puis remonte.', 'Dips', 'Between two parallel bars, lower yourself and push up.'],

  ['deadlift', 'back', 'advanced', 'Soulevé de terre', 'Soulève une barre du sol jusqu’à la position debout.', 'Deadlift', 'Lift a bar from the floor until you stand tall.'],
  ['pull-up', 'back', 'intermediate', 'Tractions', 'Suspendu à une barre, tire ton corps vers le haut.', 'Pull-up', 'Hanging from a bar, pull your body up.'],
  ['bent-over-row', 'back', 'intermediate', 'Rowing barre', 'Penché en avant, tire la barre vers ton ventre.', 'Bent-over row', 'Leaning forward, pull the bar to your stomach.'],
  ['lat-pulldown', 'back', 'beginner', 'Tirage vertical', 'À la poulie haute, tire la barre vers ta poitrine.', 'Lat pulldown', 'On the high pulley, pull the bar to your chest.'],
  ['seated-cable-row', 'back', 'beginner', 'Tirage horizontal', 'À la poulie basse, tire la poignée vers ton ventre.', 'Seated cable row', 'On the low pulley, pull the handle to your stomach.'],

  ['squat', 'legs', 'intermediate', 'Squat', 'Barre sur les épaules, fléchis les jambes puis remonte.', 'Squat', 'Bar on your shoulders, bend your legs and stand up.'],
  ['leg-press', 'legs', 'beginner', 'Presse à cuisses', 'Pousse la plateforme avec les pieds.', 'Leg press', 'Push the platform away with your feet.'],
  ['romanian-deadlift', 'legs', 'intermediate', 'Soulevé de terre roumain', 'Jambes presque tendues, travaille l’arrière des cuisses.', 'Romanian deadlift', 'With nearly straight legs, works the hamstrings.'],
  ['lunges', 'legs', 'beginner', 'Fentes', 'Fais un grand pas en avant et fléchis les deux genoux.', 'Lunges', 'Take a big step forward and bend both knees.'],
  ['leg-curl', 'legs', 'beginner', 'Leg curl', 'Allongé sur la machine, fléchis les genoux.', 'Leg curl', 'Lying on the machine, bend your knees.'],
  ['calf-raises', 'legs', 'beginner', 'Extensions des mollets', 'Monte sur la pointe des pieds, puis redescends.', 'Calf raises', 'Rise onto your toes, then come back down.'],

  ['overhead-press', 'shoulders', 'intermediate', 'Développé militaire', 'Pousse la barre des épaules jusqu’au-dessus de la tête.', 'Overhead press', 'Push the bar from your shoulders to overhead.'],
  ['lateral-raise', 'shoulders', 'beginner', 'Élévations latérales', 'Lève les haltères sur les côtés, à hauteur d’épaule.', 'Lateral raise', 'Raise the dumbbells sideways to shoulder height.'],
  ['front-raise', 'shoulders', 'beginner', 'Élévations frontales', 'Lève les haltères devant toi, à hauteur d’épaule.', 'Front raise', 'Raise the dumbbells in front of you to shoulder height.'],
  ['arnold-press', 'shoulders', 'intermediate', 'Développé Arnold', 'Tourne les paumes pendant que tu pousses vers le haut.', 'Arnold press', 'Rotate your palms while pushing up.'],

  ['bicep-curl', 'arms', 'beginner', 'Curl biceps', 'Avec des haltères, fléchis les coudes.', 'Bicep curl', 'With dumbbells, bend your elbows.'],
  ['tricep-pushdown', 'arms', 'beginner', 'Extension triceps', 'À la poulie haute, pousse la corde vers le bas.', 'Tricep pushdown', 'On the high pulley, push the rope down.'],
  ['hammer-curl', 'arms', 'beginner', 'Curl marteau', 'Fléchis les coudes, paumes face à face.', 'Hammer curl', 'Bend your elbows with palms facing each other.'],
  ['skull-crusher', 'arms', 'intermediate', 'Barre au front', 'Allongé, descends la barre vers le front, puis remonte.', 'Skull crusher', 'Lying down, lower the bar to your forehead, then push up.'],

  ['plank', 'core', 'beginner', 'Planche', 'Sur les avant-bras, garde le corps bien droit.', 'Plank', 'On your forearms, keep your body straight.'],
  ['crunch', 'core', 'beginner', 'Crunch', 'Allongé, soulève les épaules vers les genoux.', 'Crunch', 'Lying down, lift your shoulders toward your knees.'],
  ['russian-twist', 'core', 'beginner', 'Rotation russe', 'Assis, tourne le buste de gauche à droite.', 'Russian twist', 'Sitting, turn your torso from left to right.'],
  ['leg-raise', 'core', 'intermediate', 'Relevé de jambes', 'Allongé, lève les jambes tendues à la verticale.', 'Leg raise', 'Lying down, raise your straight legs to vertical.'],
  ['ab-wheel', 'core', 'advanced', 'Roue abdominale', 'Fais rouler la roue vers l’avant, puis reviens.', 'Ab wheel', 'Roll the wheel forward, then come back.'],

  ['running', 'cardio', 'all', 'Course à pied', 'Développe le souffle et l’endurance.', 'Running', 'Builds your breath and endurance.'],
  ['cycling', 'cardio', 'all', 'Vélo', 'Fait travailler le cœur en ménageant les articulations.', 'Cycling', 'Works your heart and spares your joints.'],
  ['jump-rope', 'cardio', 'beginner', 'Corde à sauter', 'Un effort intense, dans très peu de place.', 'Jump rope', 'Intense effort in very little space.'],
  ['rowing-machine', 'cardio', 'intermediate', 'Rameur', 'Fait travailler tout le corps.', 'Rowing machine', 'Works your whole body.'],
  ['burpees', 'cardio', 'intermediate', 'Burpees', 'Enchaîne un squat, une planche et un saut.', 'Burpees', 'Chain a squat, a plank and a jump.'],
];

module.exports = rows.map(([id, muscle, difficulty, nameFr, textFr, nameEn, textEn]) => ({
  id, muscle, difficulty, fr: { name: nameFr, text: textFr }, en: { name: nameEn, text: textEn },
}));

export default {
  nav: { label: 'Navigation', dashboard: 'Accueil', workouts: 'Séances', nutrition: 'Repas', achievements: 'Trophées', exercises: 'Exercices', profile: 'Mon profil', language: 'Langue' },

  common: {
    about: '{{what}} : {{name}}',
    loading: 'Chargement…', cancel: 'Annuler', delete: 'Supprimer', edit: 'Modifier', save: 'Enregistrer', saving: 'Enregistrement…', previous: 'Précédent', next: 'Suivant',
    page: 'Page {{page}} sur {{pages}}', retry: 'Réessayer', today: 'Aujourd’hui', yesterday: 'Hier', kcal: '{{value}} kcal', minutes: '{{value}} min',
    level: 'Niveau {{level}}', days_one: '{{count}} jour', days_other: '{{count}} jours',
  },

  error: {
    offline: 'Le serveur ne répond pas. Réessaie dans un instant.', server: 'Quelque chose s’est mal passé de notre côté. Réessaie.', session: 'Ta connexion a expiré. Reconnecte-toi.',
    'not-found': 'Cet élément n’existe plus.', credentials: 'Adresse ou mot de passe incorrect.', 'too-many': 'Trop d’essais. Attends un quart d’heure.',
    'username-taken': 'Ce nom est déjà pris.', 'email-taken': 'Un compte existe déjà avec cette adresse.', 'wrong-password': 'Le mot de passe actuel est incorrect.',
    invalid: 'Une valeur n’est pas valable.',
    field: {
      username: 'Le nom doit faire entre 3 et 30 caractères.', email: 'Cette adresse n’est pas valable.', password: 'Le mot de passe doit faire au moins 8 caractères.', newPassword: 'Le nouveau mot de passe doit faire au moins 8 caractères.',
      name: 'Donne un nom, 80 caractères au plus.', day: 'La date ne peut pas être dans le futur.', duration: 'La durée doit être entre 1 et 1440 minutes.',
      caloriesBurned: 'Les calories doivent être entre 0 et 10 000.', calories: 'Les calories doivent être entre 0 et 10 000.', calorieGoal: 'L’objectif doit être entre 500 et 10 000 kcal.',
      exercises: 'Vérifie les séries et les répétitions.', protein: 'Les protéines doivent être entre 0 et 1000 g.', carbs: 'Les glucides doivent être entre 0 et 1000 g.',
    },
  },

  home: {
    title: 'Transforme ton sport en aventure', intro: 'Note tes séances et tes repas. Chacun te fait avancer vers le niveau suivant.',
    start: 'Créer mon compte', login: 'Se connecter', tryIt: 'Essaie, sans compte :', addWorkout: 'Une séance, +20', addMeal: 'Un repas, +10', reset: 'Recommencer',
    streakTitle: 'Une série à entretenir', streakText: 'Chaque jour de sport de suite l’allonge. Un jour sans rien, et elle repart de zéro. Sept jours valent 50 XP.',
    badgesTitle: 'Quatre badges à décrocher', honestTitle: 'Pas de points gratuits', honestText: 'Tes points viennent de ton historique. Supprime une séance, et ses points partent avec elle.',
    footer: 'Un projet de Lucas Bonsergent, Matheo Rouviere et Adam Saidane',
  },

  auth: {
    login: 'Connexion', register: 'Créer un compte', username: 'Nom', email: 'Adresse e-mail', password: 'Mot de passe', passwordHelp: 'Au moins 8 caractères',
    loginBtn: 'Se connecter', registerBtn: 'Créer mon compte', noAccount: 'Pas encore de compte ?', hasAccount: 'Déjà un compte ?', home: 'Retour à l’accueil',
    welcome: 'Bienvenue {{name}} !',
  },

  trail: {
    label: 'Niveau {{level}}, {{xp}} XP sur 100', left: 'Encore {{xp}} XP avant le niveau {{level}}', total: '{{xp}} XP en tout', step: 'Un caillou vaut 10 XP : un repas, ou une demi-séance.',
  },

  celebrate: { level: 'Niveau {{level}} atteint !', badge: 'Badge débloqué : {{name}}' },

  streak: {
    title: 'Série en cours', safe: 'Séance faite aujourd’hui, la série continue.', risk: 'Fais une séance aujourd’hui pour la garder.', none: 'Une séance aujourd’hui en lance une nouvelle.', best: 'Record : {{days}}',
  },

  dashboard: {
    hello: 'Bonjour {{name}}', addWorkout: 'Ajouter une séance', addMeal: 'Ajouter un repas', calories: 'Calories, 7 derniers jours', eaten: 'Mangées', burned: 'Dépensées en sport', goal: 'Objectif {{value}}',
    minutes: 'Minutes de sport, 7 derniers jours', minutesUnit: 'Minutes', next: 'Prochain badge', allBadges: 'Tu as tous les badges !', seeAll: 'Voir tous les trophées', day: 'Jour',
  },

  workouts: {
    title: 'Mes séances', add: 'Ajouter une séance', new: 'Nouvelle séance', editTitle: 'Modifier la séance', name: 'Nom', namePlaceholder: 'Course au bord du lac', type: 'Type', day: 'Jour', duration: 'Durée (minutes)', burned: 'Calories dépensées',
    optional: 'facultatif', exercises: 'Exercices', addExercise: 'Ajouter un exercice…', sets: 'Séries de {{name}}', reps: 'Répétitions de {{name}}', removeExercise: 'Retirer {{name}}', times: '×',
    search: 'Chercher par nom', allTypes: 'Tous', period: 'Période', custom: 'Dates au choix', all: 'Depuis le début', last7: '7 derniers jours', last30: '30 derniers jours', from: 'Du', to: 'Au', clear: 'Effacer les filtres',
    count_one: '{{count}} séance', count_other: '{{count}} séances', added: 'Séance ajoutée, +20 XP', updated: 'Séance modifiée', deleted: 'Séance supprimée, −20 XP',
    empty: 'Aucune séance pour l’instant', emptyText: 'La première te rapporte 20 XP et un badge.', nothing: 'Aucune séance ne correspond', filters: 'Filtres',
    types: { strength: 'Force', cardio: 'Cardio', yoga: 'Yoga', other: 'Autre' },
  },

  nutrition: {
    title: 'Mes repas', add: 'Ajouter un repas', new: 'Nouveau repas', day: 'Journée', history: 'Historique', previousDay: 'Jour précédent', nextDay: 'Jour suivant', name: 'Plat ou aliment', namePlaceholder: 'Riz, poulet et brocolis',
    type: 'Moment', calories: 'Calories', protein: 'Protéines (g)', carbs: 'Glucides (g)', proteinShort: '{{value}} g de protéines', carbsShort: '{{value}} g de glucides',
    added: 'Repas ajouté, +10 XP', deleted: 'Repas supprimé, −10 XP', empty: 'Aucun repas noté ce jour-là', emptyText: 'Chaque repas rapporte 10 XP.', noHistory: 'Aucun repas noté pour l’instant',
    meals_one: '{{count}} repas', meals_other: '{{count}} repas', goal: 'Objectif du jour', editGoal: 'Changer l’objectif', goalLabel: 'Objectif (kcal par jour)', goalSaved: 'Objectif enregistré',
    left: 'Il reste {{value}} kcal', reached: 'Objectif atteint', over: '{{value}} kcal au-dessus de l’objectif',
    types: { breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', snack: 'Collation', dinner: 'Dîner' },
  },

  achievements: {
    title: 'Mes trophées', badges: 'Badges', earned: 'Débloqué', earn: 'Comment gagner des XP', workout: 'Une séance', meal: 'Un repas', week: '7 jours de suite',
    names: { 'first-workout': 'Premier pas', 'ten-workouts': 'Habitude prise', 'fifty-workouts': 'Sans relâche', 'week-streak': 'Semaine parfaite' },
    texts: { 'first-workout': 'Fais ta première séance', 'ten-workouts': 'Fais 10 séances', 'fifty-workouts': 'Fais 50 séances', 'week-streak': 'Bouge 7 jours de suite' },
  },

  exercises: {
    title: 'Exercices', search: 'Chercher un exercice', count_one: '{{count}} exercice', count_other: '{{count}} exercices', all: 'Tout le corps', allLevels: 'Tous niveaux', use: 'Ajouter à une séance', nothing: 'Aucun exercice ne correspond', muscle: 'Partie du corps', difficulty: 'Niveau',
    muscles: { chest: 'Pectoraux', back: 'Dos', legs: 'Jambes', shoulders: 'Épaules', arms: 'Bras', core: 'Abdos', cardio: 'Cardio' },
    levels: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé', all: 'Pour tous' },
  },

  profile: {
    title: 'Mon profil', workouts: 'Séances', meals: 'Repas', burned: 'kcal dépensées', minutes: 'Minutes de sport', username: 'Changer de nom', usernameSaved: 'Nom changé', password: 'Changer de mot de passe',
    current: 'Mot de passe actuel', next: 'Nouveau mot de passe', confirm: 'Encore une fois', mismatch: 'Les deux mots de passe sont différents.', passwordSaved: 'Mot de passe changé, les autres appareils sont déconnectés',
    logout: 'Me déconnecter', remove: 'Supprimer mon compte', removeText: 'Tes séances, tes repas et ton compte seront effacés pour de bon.', removeBtn: 'Tout effacer', removed: 'Compte supprimé',
  },
};

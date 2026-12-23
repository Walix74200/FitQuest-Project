export default {
  nav: { label: 'Navigation', dashboard: 'Home', workouts: 'Workouts', nutrition: 'Meals', achievements: 'Trophies', exercises: 'Exercises', profile: 'My profile', language: 'Language' },

  common: {
    about: '{{what}}: {{name}}',
    loading: 'Loading…', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', save: 'Save', saving: 'Saving…', previous: 'Previous', next: 'Next',
    page: 'Page {{page}} of {{pages}}', retry: 'Try again', today: 'Today', yesterday: 'Yesterday', kcal: '{{value}} kcal', minutes: '{{value}} min',
    level: 'Level {{level}}', days_one: '{{count}} day', days_other: '{{count}} days',
  },

  error: {
    offline: 'The server is not answering. Try again in a moment.', server: 'Something went wrong on our side. Please try again.', session: 'Your session has expired. Please sign in again.',
    'not-found': 'This item no longer exists.', credentials: 'Wrong email or password.', 'too-many': 'Too many attempts. Wait fifteen minutes.',
    'username-taken': 'This name is already taken.', 'email-taken': 'An account already uses this email.', 'wrong-password': 'The current password is wrong.',
    invalid: 'One of the values is not valid.',
    field: {
      username: 'The name must be 3 to 30 characters long.', email: 'This email is not valid.', password: 'The password needs at least 8 characters.', newPassword: 'The new password needs at least 8 characters.',
      name: 'Give it a name, 80 characters at most.', day: 'The date cannot be in the future.', duration: 'The duration must be between 1 and 1440 minutes.',
      caloriesBurned: 'Calories must be between 0 and 10,000.', calories: 'Calories must be between 0 and 10,000.', calorieGoal: 'The goal must be between 500 and 10,000 kcal.',
      exercises: 'Check the sets and reps.', protein: 'Protein must be between 0 and 1000 g.', carbs: 'Carbs must be between 0 and 1000 g.',
    },
  },

  home: {
    title: 'Turn your training into an adventure', intro: 'Log your workouts and meals. Each one takes you closer to the next level.',
    start: 'Create my account', login: 'Sign in', tryIt: 'Try it, no account needed:', addWorkout: 'A workout, +20', addMeal: 'A meal, +10', reset: 'Start over',
    streakTitle: 'A streak to keep alive', streakText: 'Every day of training in a row makes it longer. Miss a day and it starts over. Seven days are worth 50 XP.',
    badgesTitle: 'Four badges to earn', honestTitle: 'No free points', honestText: 'Your points come from your history. Delete a workout and its points go with it.',
    footer: 'A project by Lucas Bonsergent, Matheo Rouviere and Adam Saidane',
  },

  auth: {
    login: 'Sign in', register: 'Create an account', username: 'Name', email: 'Email', password: 'Password', passwordHelp: 'At least 8 characters',
    loginBtn: 'Sign in', registerBtn: 'Create my account', noAccount: 'No account yet?', hasAccount: 'Already have an account?', home: 'Back to the home page',
    welcome: 'Welcome {{name}}!',
  },

  trail: {
    label: 'Level {{level}}, {{xp}} XP out of 100', left: '{{xp}} XP left before level {{level}}', total: '{{xp}} XP in total', step: 'One stone is worth 10 XP: a meal, or half a workout.',
  },

  celebrate: { level: 'Level {{level}} reached!', badge: 'Badge unlocked: {{name}}' },

  streak: {
    title: 'Current streak', safe: 'Today’s workout is done, the streak goes on.', risk: 'Work out today to keep it alive.', none: 'A workout today starts a new one.', best: 'Best: {{days}}',
  },

  dashboard: {
    hello: 'Hello {{name}}', addWorkout: 'Add a workout', addMeal: 'Add a meal', calories: 'Calories, last 7 days', eaten: 'Eaten', burned: 'Burned training', goal: 'Goal {{value}}',
    minutes: 'Training minutes, last 7 days', minutesUnit: 'Minutes', next: 'Next badge', allBadges: 'You have every badge!', seeAll: 'See all trophies', day: 'Day',
  },

  workouts: {
    title: 'My workouts', add: 'Add a workout', new: 'New workout', editTitle: 'Edit the workout', name: 'Name', namePlaceholder: 'Run by the lake', type: 'Type', day: 'Day', duration: 'Duration (minutes)', burned: 'Calories burned',
    optional: 'optional', exercises: 'Exercises', addExercise: 'Add an exercise…', sets: 'Sets of {{name}}', reps: 'Reps of {{name}}', removeExercise: 'Remove {{name}}', times: '×',
    search: 'Search by name', allTypes: 'All', period: 'Period', custom: 'Custom dates', all: 'All time', last7: 'Last 7 days', last30: 'Last 30 days', from: 'From', to: 'To', clear: 'Clear filters',
    count_one: '{{count}} workout', count_other: '{{count}} workouts', added: 'Workout added, +20 XP', updated: 'Workout updated', deleted: 'Workout deleted, −20 XP',
    empty: 'No workouts yet', emptyText: 'The first one earns you 20 XP and a badge.', nothing: 'No workout matches', filters: 'Filters',
    types: { strength: 'Strength', cardio: 'Cardio', yoga: 'Yoga', other: 'Other' },
  },

  nutrition: {
    title: 'My meals', add: 'Add a meal', new: 'New meal', day: 'Day', history: 'History', previousDay: 'Previous day', nextDay: 'Next day', name: 'Dish or food', namePlaceholder: 'Rice, chicken and broccoli',
    type: 'When', calories: 'Calories', protein: 'Protein (g)', carbs: 'Carbs (g)', proteinShort: '{{value}} g of protein', carbsShort: '{{value}} g of carbs',
    added: 'Meal added, +10 XP', deleted: 'Meal deleted, −10 XP', empty: 'No meals logged that day', emptyText: 'Every meal earns 10 XP.', noHistory: 'No meals logged yet',
    meals_one: '{{count}} meal', meals_other: '{{count}} meals', goal: 'Goal for the day', editGoal: 'Change the goal', goalLabel: 'Goal (kcal per day)', goalSaved: 'Goal saved',
    left: '{{value}} kcal left', reached: 'Goal reached', over: '{{value}} kcal over the goal',
    types: { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' },
  },

  achievements: {
    title: 'My trophies', badges: 'Badges', earned: 'Unlocked', earn: 'How to earn XP', workout: 'A workout', meal: 'A meal', week: '7 days in a row',
    names: { 'first-workout': 'First step', 'ten-workouts': 'Good habit', 'fifty-workouts': 'Relentless', 'week-streak': 'Perfect week' },
    texts: { 'first-workout': 'Finish your first workout', 'ten-workouts': 'Finish 10 workouts', 'fifty-workouts': 'Finish 50 workouts', 'week-streak': 'Train 7 days in a row' },
  },

  exercises: {
    title: 'Exercises', search: 'Search for an exercise', count_one: '{{count}} exercise', count_other: '{{count}} exercises', all: 'Whole body', allLevels: 'All levels', use: 'Add to a workout', nothing: 'No exercise matches', muscle: 'Body part', difficulty: 'Level',
    muscles: { chest: 'Chest', back: 'Back', legs: 'Legs', shoulders: 'Shoulders', arms: 'Arms', core: 'Core', cardio: 'Cardio' },
    levels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', all: 'For everyone' },
  },

  profile: {
    title: 'My profile', workouts: 'Workouts', meals: 'Meals', burned: 'kcal burned', minutes: 'Training minutes', username: 'Change my name', usernameSaved: 'Name changed', password: 'Change my password',
    current: 'Current password', next: 'New password', confirm: 'Once more', mismatch: 'The two passwords are different.', passwordSaved: 'Password changed, other devices are signed out',
    logout: 'Sign out', remove: 'Delete my account', removeText: 'Your workouts, your meals and your account will be erased for good.', removeBtn: 'Erase everything', removed: 'Account deleted',
  },
};

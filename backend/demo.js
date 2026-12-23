// npm run demo : une base en mémoire et un compte rempli, sans rien installer d'autre.
// Tout disparaît quand on arrête le programme.
const { MongoMemoryServer } = require('mongodb-memory-server');
const bcrypt = require('bcryptjs');
const sample = require('./data/sample');

(async () => {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri('fitquest');
  await require('./database')(process.env.MONGO_URI);
  const User = require('./models/User');
  const { username, email, password } = sample.account;
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 12) });
  // Le jour d'ici, pas celui de Londres.
  const now = new Date();
  const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const mine = rows => rows.map(row => ({ ...row, user: user._id }));
  await require('./models/Workout').insertMany(mine(sample.workouts(today)));
  await require('./models/Meal').insertMany(mine(sample.meals(today)));

  const { port } = require('./config');
  require('./app')().listen(port, error => {
    if (error) throw error;
    console.log(`FitQuest : http://localhost:${port}\nCompte de démonstration : ${email} / ${password}`);
  });
})();

const mongoose = require('mongoose');
const { mongoUri, port } = require('./config');
const connect = require('./database');
const createApp = require('./app');

connect(mongoUri).then(() => {
  const server = createApp().listen(port, error => {
    if (error) throw error;
    console.log(`FitQuest : http://localhost:${port}`);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.close(() => mongoose.disconnect().then(() => process.exit(0))));
  }
}).catch(error => {
  console.error(`Base de données injoignable : ${error.message}`);
  process.exit(1);
});

const path = require('node:path');
const fs = require('node:fs');
const express = require('express');
const helmet = require('helmet');
const mongoose = require('mongoose');
const routes = require('./routes');
const localDay = require('./middleware/localDay');

const INTERFACE = path.join(__dirname, '../frontend/dist');

module.exports = () => {
  const app = express();
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } }, strictTransportSecurity: false }));
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/health', (req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ ok });
  });
  app.use('/api', localDay, routes());
  app.use('/api', (req, res) => res.status(404).json({ error: 'not-found' }));

  // Une fois construite, l'interface est servie par le même serveur.
  if (fs.existsSync(INTERFACE)) {
    app.use('/assets', express.static(path.join(INTERFACE, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(INTERFACE));
    app.get('/{*page}', (req, res) => res.sendFile(path.join(INTERFACE, 'index.html')));
  }

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.code === 11000) return res.status(409).json({ error: `${Object.keys(err.keyPattern)[0]}-taken` });
    if (err.name === 'CastError') return res.status(404).json({ error: 'not-found' });
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'invalid' });
    console.error(err);
    res.status(500).json({ error: 'server' });
  });
  return app;
};

// Vérifie la demande et range les valeurs propres dans req.data.
module.exports = (schema, from = 'body') => (req, res, next) => {
  const { value, error } = schema.validate(req[from] ?? {}, { stripUnknown: true, context: { today: req.today } });
  if (error) return res.status(400).json({ error: 'invalid', field: String(error.details[0].path[0] ?? '') });
  req.data = value;
  next();
};

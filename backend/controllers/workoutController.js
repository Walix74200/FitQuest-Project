const Workout = require('../models/Workout');
const progressOf = require('../progress');

const PER_PAGE = 20;
const literal = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.create = async (req, res) => {
  const workout = await Workout.create({ ...req.data, user: req.user._id });
  res.status(201).json({ workout, progress: await progressOf(req.user, req.today) });
};

exports.list = async (req, res) => {
  const { type, from, to, search, page } = req.data;
  const filter = { user: req.user._id };
  if (type) filter.type = type;
  if (from || to) filter.day = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  if (search) filter.name = { $regex: literal(search), $options: 'i' };

  const [workouts, [totals]] = await Promise.all([
    Workout.find(filter).sort({ day: -1, _id: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE),
    Workout.aggregate([
      { $match: filter },
      { $group: { _id: null, count: { $sum: 1 }, minutes: { $sum: '$duration' }, burned: { $sum: '$caloriesBurned' } } },
    ]),
  ]);
  const { count = 0, minutes = 0, burned = 0 } = totals || {};
  res.json({ workouts, count, minutes, burned, pages: Math.ceil(count / PER_PAGE) });
};

exports.update = async (req, res) => {
  const workout = await Workout.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.data, { returnDocument: 'after' });
  if (!workout) return res.status(404).json({ error: 'not-found' });
  res.json({ workout, progress: await progressOf(req.user, req.today) });
};

exports.remove = async (req, res) => {
  const { deletedCount } = await Workout.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!deletedCount) return res.status(404).json({ error: 'not-found' });
  res.json({ progress: await progressOf(req.user, req.today) });
};

const Meal = require('../models/Meal');
const progressOf = require('../progress');

const DAYS_PER_PAGE = 7;

exports.create = async (req, res) => {
  const meal = await Meal.create({ ...req.data, user: req.user._id });
  res.status(201).json({ meal, progress: await progressOf(req.user, req.today) });
};

exports.ofDay = async (req, res) => {
  res.json({ meals: await Meal.find({ user: req.user._id, day: req.data.day }).sort({ _id: 1 }) });
};

exports.history = async (req, res) => {
  const [{ days, total }] = await Meal.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$day', meals: { $sum: 1 }, calories: { $sum: '$calories' }, protein: { $sum: '$protein' }, carbs: { $sum: '$carbs' } } },
    { $sort: { _id: -1 } },
    { $facet: {
      days: [
        { $skip: (req.data.page - 1) * DAYS_PER_PAGE }, { $limit: DAYS_PER_PAGE },
        { $project: { _id: 0, day: '$_id', meals: 1, calories: 1, protein: 1, carbs: 1 } },
      ],
      total: [{ $count: 'days' }],
    } },
  ]);
  res.json({ days, pages: Math.ceil((total[0]?.days ?? 0) / DAYS_PER_PAGE) });
};

exports.remove = async (req, res) => {
  const { deletedCount } = await Meal.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!deletedCount) return res.status(404).json({ error: 'not-found' });
  res.json({ progress: await progressOf(req.user, req.today) });
};

const Idea = require('../models/Idea');
const User = require('../models/User');

const createIdea = async (req, res) => {
  try {
    const idea = await Idea.create({ ...req.body, user: req.user.id });
    await User.findByIdAndUpdate(req.user.id, { $inc: { 'stats.savedIdeas': 1 } });
    res.status(201).json({ success: true, data: idea });
  } catch (error) {
    console.error('Create idea error:', error);
    res.status(500).json({ success: false, message: 'Failed to create idea' });
  }
};

const getIdeas = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    let query = { user: req.user.id };
    if (status) query.status = status;

    const ideas = await Idea.find(query)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Idea.countDocuments(query);

    res.json({
      success: true,
      data: ideas,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Get ideas error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve ideas' });
  }
};

const getIdea = async (req, res) => {
  try {
    const idea = await Idea.findOne({ _id: req.params.id, user: req.user.id });
    if (!idea) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }
    idea.views += 1;
    await idea.save();
    res.json({ success: true, data: idea });
  } catch (error) {
    console.error('Get idea error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve idea' });
  }
};

const updateIdea = async (req, res) => {
  try {
    const idea = await Idea.findOne({ _id: req.params.id, user: req.user.id });
    if (!idea) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }
    const updatedIdea = await Idea.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: updatedIdea });
  } catch (error) {
    console.error('Update idea error:', error);
    res.status(500).json({ success: false, message: 'Failed to update idea' });
  }
};

const deleteIdea = async (req, res) => {
  try {
    const idea = await Idea.findOne({ _id: req.params.id, user: req.user.id });
    if (!idea) {
      return res.status(404).json({ success: false, message: 'Idea not found' });
    }
    await idea.deleteOne();
    await User.findByIdAndUpdate(req.user.id, { $inc: { 'stats.savedIdeas': -1 } });
    res.json({ success: true, message: 'Idea deleted successfully' });
  } catch (error) {
    console.error('Delete idea error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete idea' });
  }
};

module.exports = { createIdea, getIdeas, getIdea, updateIdea, deleteIdea };
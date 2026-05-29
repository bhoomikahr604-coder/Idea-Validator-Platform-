const mongoose = require('mongoose');
const Idea = require('../models/Idea');
const User = require('../models/User');
const ValidationHistory = require('../models/ValidationHistory');
const validationService = require('../services/validationService');

// @desc    Validate an idea
// @route   POST /api/validate
const validateIdea = async (req, res) => {
  try {
    const startTime = Date.now();
    const { title, description, category, targetAudience, saveIdea } = req.body;

    const validationResult = await validationService.validateIdea({ title, description, category, targetAudience });
    const processingTime = Date.now() - startTime;

    let savedIdea = null;

    if (req.user && saveIdea) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });

      savedIdea = await Idea.create({
        user: req.user.id,
        title,
        description,
        category,
        targetAudience,
        validationResult,
        lastValidatedAt: Date.now(),
        status: 'validated'
      });

      const newTotal = user.stats.totalValidations + 1;
      const newAvg = (user.stats.averageScore * user.stats.totalValidations + validationResult.overallScore) / newTotal;

      user.stats.savedIdeas += 1;
      user.stats.totalValidations = newTotal;
      user.stats.averageScore = newAvg;
      await user.save();
    }

    if (req.user) {
      await ValidationHistory.create({
        user: req.user.id,
        idea: savedIdea ? savedIdea._id : null,
        inputData: { title, description, category, targetAudience },
        result: validationResult,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        processingTime
      });
    }

    res.json({
      success: true,
      data: { validationResult, savedIdea: savedIdea ? { id: savedIdea._id, title: savedIdea.title } : null }
    });
  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({ success: false, message: 'Failed to validate idea' });
  }
};

// @desc    Get validation history
// @route   GET /api/validate/history
const getValidationHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const history = await ValidationHistory.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await ValidationHistory.countDocuments({ user: req.user.id });

    res.json({
      success: true,
      data: history,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve validation history' });
  }
};

// @desc    Get validation stats
// @route   GET /api/validate/stats
const getValidationStats = async (req, res) => {
  try {
    const stats = await ValidationHistory.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: null,
          totalValidations: { $sum: 1 },
          averageScore: { $avg: '$result.overallScore' },
          highestScore: { $max: '$result.overallScore' },
          lowestScore: { $min: '$result.overallScore' },
          totalProcessingTime: { $sum: '$processingTime' }
        }
      }
    ]);

    const categoryStats = await ValidationHistory.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: '$inputData.category',
          count: { $sum: 1 },
          avgScore: { $avg: '$result.overallScore' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overall: stats[0] || { totalValidations: 0, averageScore: 0, highestScore: 0, lowestScore: 0 },
        categoryBreakdown: categoryStats
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve validation statistics' });
  }
};

// @desc    Get API health status
// @route   GET /api/health
const getHealth = async (req, res) => {
  try {
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    res.json({
      success: true,
      data: {
        status: 'UP',
        database: dbStatus,
        uptime: process.uptime(),
        timestamp: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Health check failed' });
  }
};

module.exports = { validateIdea, getValidationHistory, getValidationStats, getHealth };
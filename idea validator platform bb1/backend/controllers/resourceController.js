const Resource = require('../models/Resource');

// @desc    Get all resources
// @route   GET /api/resources
const getResources = async (req, res) => {
  try {
    const { type, search, page = 1, limit = 20 } = req.query;
    let query = { isActive: true, status: 'approved' };

    if (type && type !== 'all') {
      query.type = type;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const resources = await Resource.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Resource.countDocuments(query);

    res.json({
      success: true,
      data: resources,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve resources' });
  }
};

// @desc    Suggest a resource
// @route   POST /api/resources/suggest
const suggestResource = async (req, res) => {
  try {
    const { title, type, url, description } = req.body;

    const resource = await Resource.create({
      title,
      type,
      url,
      description,
      category: 'pending',
      suggestedBy: req.user ? req.user.id : null,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Resource suggested successfully! Our team will review it.',
      data: resource
    });
  } catch (error) {
    console.error('Suggest resource error:', error);
    res.status(500).json({ success: false, message: 'Failed to suggest resource' });
  }
};

module.exports = { getResources, suggestResource };
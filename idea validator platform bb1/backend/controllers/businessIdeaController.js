const BusinessIdea = require('../models/BusinessIdea');
const seedIdeas = require('../data/businessIdeas');

async function ensureSeedData() {
  const count = await BusinessIdea.countDocuments();
  if (count === 0) {
    await BusinessIdea.insertMany(seedIdeas);
  }
}

const getBusinessIdeas = async (req, res) => {
  try {
    await ensureSeedData();

    const { category, search } = req.query;
    const query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { audience: regex }
      ];
    }

    const ideas = await BusinessIdea.find(query).sort({ createdAt: 1, title: 1 });

    res.json({
      success: true,
      count: ideas.length,
      data: ideas
    });
  } catch (error) {
    console.error('Get business ideas error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve business ideas' });
  }
};

const getBusinessIdeaCategories = async (req, res) => {
  try {
    await ensureSeedData();

    const categories = await BusinessIdea.distinct('category', { isActive: true });

    res.json({
      success: true,
      data: ['all', ...categories.sort()]
    });
  } catch (error) {
    console.error('Get business idea categories error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve business idea categories' });
  }
};

module.exports = {
  getBusinessIdeas,
  getBusinessIdeaCategories
};

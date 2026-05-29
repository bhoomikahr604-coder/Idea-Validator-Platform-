const express = require('express');
const { getBusinessIdeas, getBusinessIdeaCategories } = require('../controllers/businessIdeaController');

const router = express.Router();

router.get('/', getBusinessIdeas);
router.get('/categories', getBusinessIdeaCategories);

module.exports = router;

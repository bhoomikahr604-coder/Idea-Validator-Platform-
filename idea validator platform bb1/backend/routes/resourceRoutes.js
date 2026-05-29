const express = require('express');
const router = express.Router();
const { getResources, suggestResource } = require('../controllers/resourceController');
const { protect } = require('../middleware/auth');

router.get('/', getResources);
router.post('/suggest', protect, suggestResource);

module.exports = router;
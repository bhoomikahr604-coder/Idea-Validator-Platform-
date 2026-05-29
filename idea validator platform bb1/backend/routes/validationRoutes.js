const express = require('express');
const router = express.Router();
const { validateIdea, getValidationHistory, getValidationStats } = require('../controllers/validationController');
const { protect, optionalProtect } = require('../middleware/auth');

router.post('/', optionalProtect, validateIdea);
router.get('/history', protect, getValidationHistory);
router.get('/stats', protect, getValidationStats);

module.exports = router;

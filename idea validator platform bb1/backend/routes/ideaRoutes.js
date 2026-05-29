const express = require('express');
const router = express.Router();
const { createIdea, getIdeas, getIdea, updateIdea, deleteIdea } = require('../controllers/ideaController');
const { protect } = require('../middleware/auth');
const { validateIdea } = require('../middleware/validation');

router.post('/', protect, validateIdea, createIdea);
router.get('/', protect, getIdeas);
router.get('/:id', protect, getIdea);
router.put('/:id', protect, validateIdea, updateIdea);
router.delete('/:id', protect, deleteIdea);

module.exports = router;
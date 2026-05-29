const mongoose = require('mongoose');

const businessIdeaSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  audience: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  businessModel: {
    type: String,
    required: true,
    trim: true
  },
  stage: {
    type: String,
    default: 'ready-to-validate',
    trim: true
  },
  growth: {
    type: String,
    default: ''
  },
  volume: {
    type: String,
    default: ''
  },
  tag: {
    type: String,
    default: 'Rising'
  },
  insight: {
    type: String,
    default: ''
  },
  validationTips: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

businessIdeaSchema.index({ category: 1, isActive: 1 });
businessIdeaSchema.index({ title: 'text', description: 'text', audience: 'text' });

module.exports = mongoose.model('BusinessIdea', businessIdeaSchema);

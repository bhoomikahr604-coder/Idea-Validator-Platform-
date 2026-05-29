const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide an idea title'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide an idea description'],
    minlength: [20, 'Description must be at least 20 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'E-commerce', 'Health', 'Education', 'Finance', 'Other']
  },
  targetAudience: {
    type: String,
    required: true,
    trim: true
  },
  businessModel: [{
    type: String,
    enum: ['subscription', 'freemium', 'one-time', 'advertising', 'marketplace', 'affiliate', 'other']
  }],
  status: {
    type: String,
    enum: ['draft', 'validated', 'in-progress', 'launched', 'pivoted', 'archived'],
    default: 'draft'
  },
  validationResult: {
    overallScore: Number,
    scores: {
      marketDemand: Number,
      competition: Number,
      innovation: Number,
      feasibility: Number,
      scalability: Number
    },
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    riskFactors: [String],
    marketInsights: String,
    recommendation: String,
    confidence: Number
  },
  notes: [{
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [String],
  isPublic: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  lastValidatedAt: Date
}, {
  timestamps: true
});

ideaSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Idea', ideaSchema);
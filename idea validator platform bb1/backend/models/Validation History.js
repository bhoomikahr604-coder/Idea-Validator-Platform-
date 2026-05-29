const mongoose = require('mongoose');

const validationHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  idea: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Idea'
  },
  inputData: {
    title: String,
    description: String,
    category: String,
    targetAudience: String
  },
  result: {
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
  ipAddress: String,
  userAgent: String,
  processingTime: Number
}, {
  timestamps: true
});

validationHistorySchema.index({ user: 1, createdAt: -1 });
validationHistorySchema.index({ overallScore: -1 });

module.exports = mongoose.model('ValidationHistory', validationHistorySchema);
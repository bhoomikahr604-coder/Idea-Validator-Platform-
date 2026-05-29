const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['article', 'video', 'tool', 'template', 'course', 'ebook']
  },
  category: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  icon: String,
  readTime: String,
  duration: String,
  downloads: String,
  rating: String,
  author: String,
  level: String,
  instructor: String,
  students: String,
  lessons: String,
  pages: String,
  format: String,
  features: String,
  suggestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  views: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

resourceSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);
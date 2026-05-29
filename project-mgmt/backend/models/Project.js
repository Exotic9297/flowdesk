const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  clientName: { type: String, default: '' },
  type: {
    type: String,
    enum: ['web', 'mobile', 'design', 'backend', 'fullstack', 'other'],
    default: 'web'
  },
  status: {
    type: String,
    enum: ['planning', 'ui-ux', 'development', 'testing', 'revision', 'delivery', 'completed'],
    default: 'planning'
  },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  startDate: { type: Date, default: Date.now },
  deadline: { type: Date, required: true },
  estimatedHours: { type: Number, default: 0 },
  actualHours: { type: Number, default: 0 },
  budget: { type: Number, default: 0 },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  files: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  tags: [{ type: String }],
  isDelayed: { type: Boolean, default: false },
  completedAt: { type: Date },
}, { timestamps: true });

// Auto-calculate delay status
projectSchema.pre('save', function (next) {
  if (this.deadline && this.status !== 'completed') {
    this.isDelayed = new Date() > new Date(this.deadline);
  }
  next();
});

module.exports = mongoose.model('Project', projectSchema);

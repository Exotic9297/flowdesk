const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['task_assigned', 'deadline_approaching', 'task_overdue', 'project_completed', 'status_changed', 'report_submitted', 'general'],
    default: 'general'
  },
  relatedProject: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  relatedTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);

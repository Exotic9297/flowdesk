const mongoose = require('mongoose');

const dailyReportSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  completedWork: { type: String, required: true },
  currentProgress: { type: String, default: '' },
  blockers: { type: String, default: '' },
  tomorrowPlan: { type: String, default: '' },
  hoursWorked: { type: Number, default: 0 },
  tasksCompleted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  projectsWorkedOn: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
  mood: { type: String, enum: ['great', 'good', 'okay', 'bad'], default: 'good' },
}, { timestamps: true });

module.exports = mongoose.model('DailyReport', dailyReportSchema);

const DailyReport = require('../models/DailyReport');
const ActivityLog = require('../models/ActivityLog');

exports.submitReport = async (req, res) => {
  try {
    const { completedWork, currentProgress, blockers, tomorrowPlan, hoursWorked, tasksCompleted, projectsWorkedOn, mood } = req.body;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const existing = await DailyReport.findOne({ employee: req.user._id, date: { $gte: today, $lte: todayEnd } });
    let report;
    if (existing) {
      Object.assign(existing, { completedWork, currentProgress, blockers, tomorrowPlan, hoursWorked, tasksCompleted, projectsWorkedOn, mood });
      report = await existing.save();
    } else {
      report = await DailyReport.create({ employee: req.user._id, completedWork, currentProgress, blockers, tomorrowPlan, hoursWorked, tasksCompleted, projectsWorkedOn, mood });
    }

    await ActivityLog.create({ user: req.user._id, action: 'submitted daily report', entity: 'report', entityId: report._id });
    req.io.emit('report_submitted', { userId: req.user._id, userName: req.user.name });
    res.status(201).json({ success: true, report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getReports = async (req, res) => {
  try {
    const { employee, startDate, endDate, page = 1, limit = 20 } = req.query;
    const query = {};

    if (req.user.role === 'employee') query.employee = req.user._id;
    else if (employee) query.employee = employee;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;
    const total = await DailyReport.countDocuments(query);
    const reports = await DailyReport.find(query)
      .populate('employee', 'name email avatar')
      .populate('tasksCompleted', 'title status')
      .populate('projectsWorkedOn', 'name')
      .sort({ date: -1 })
      .skip(skip).limit(parseInt(limit));

    res.json({ success: true, total, reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTodayReports = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
    const reports = await DailyReport.find({ date: { $gte: today, $lte: todayEnd } })
      .populate('employee', 'name email avatar designation');
    res.json({ success: true, reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

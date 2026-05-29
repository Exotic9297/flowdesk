const Project = require('../models/Project');
const Task = require('../models/Task');
const DailyReport = require('../models/DailyReport');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

exports.getAdminDashboard = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const [
      totalProjects, activeProjects, completedProjects, delayedProjects,
      totalTasks, completedTasks, pendingTasks,
      todayTasks, recentActivity, employees, todayReports
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: { $in: ['planning', 'ui-ux', 'development', 'testing', 'revision', 'delivery'] } }),
      Project.countDocuments({ status: 'completed' }),
      Project.countDocuments({ isDelayed: true }),
      Task.countDocuments(),
      Task.countDocuments({ status: 'completed' }),
      Task.countDocuments({ status: { $in: ['pending', 'in-progress'] } }),
      Task.countDocuments({ dueDate: { $gte: today, $lte: todayEnd }, status: { $ne: 'completed' } }),
      ActivityLog.find().populate('user', 'name avatar').sort({ createdAt: -1 }).limit(10),
      User.find({ role: 'employee', isActive: true }).select('name email avatar designation lastLogin'),
      DailyReport.find({ date: { $gte: today, $lte: todayEnd } }).populate('employee', 'name avatar'),
    ]);

    // Employee productivity
    const employeeStats = await Promise.all(employees.map(async (emp) => {
      const empTasks = await Task.countDocuments({ assignedTo: emp._id });
      const empCompleted = await Task.countDocuments({ assignedTo: emp._id, status: 'completed' });
      const empProjects = await Project.countDocuments({ assignedTo: emp._id });
      return {
        ...emp.toObject(),
        totalTasks: empTasks,
        completedTasks: empCompleted,
        productivity: empTasks > 0 ? Math.round((empCompleted / empTasks) * 100) : 0,
        activeProjects: empProjects,
      };
    }));

    // Project status breakdown
    const projectStatusBreakdown = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Weekly task completion
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d); dEnd.setHours(23, 59, 59, 999);
      const count = await Task.countDocuments({ completedAt: { $gte: d, $lte: dEnd } });
      last7Days.push({ date: d.toISOString().split('T')[0], completed: count });
    }

    res.json({
      success: true,
      stats: { totalProjects, activeProjects, completedProjects, delayedProjects, totalTasks, completedTasks, pendingTasks, todayTasks },
      recentActivity, employeeStats, projectStatusBreakdown, last7Days, todayReports,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEmployeeDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const [assignedTasks, todayTasks, pendingTasks, completedTasks, assignedProjects] = await Promise.all([
      Task.countDocuments({ assignedTo: userId }),
      Task.find({ assignedTo: userId, dueDate: { $gte: today, $lte: todayEnd } }).populate('project', 'name'),
      Task.find({ assignedTo: userId, status: { $in: ['pending', 'in-progress'] } }).populate('project', 'name').sort({ dueDate: 1 }).limit(5),
      Task.countDocuments({ assignedTo: userId, status: 'completed' }),
      Project.find({ assignedTo: userId, status: { $ne: 'completed' } }).select('name status progress deadline').limit(5),
    ]);

    // Upcoming deadlines
    const upcomingDeadlines = await Task.find({
      assignedTo: userId,
      status: { $ne: 'completed' },
      dueDate: { $gte: today, $lte: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000) },
    }).populate('project', 'name').sort({ dueDate: 1 });

    const todayReport = await DailyReport.findOne({ employee: userId, date: { $gte: today, $lte: todayEnd } });
    const productivity = assignedTasks > 0 ? Math.round((completedTasks / assignedTasks) * 100) : 0;

    res.json({
      success: true,
      stats: { assignedTasks, todayTasksCount: todayTasks.length, pendingTasksCount: pendingTasks.length, completedTasks, productivity },
      todayTasks, pendingTasks, assignedProjects, upcomingDeadlines, todayReport,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

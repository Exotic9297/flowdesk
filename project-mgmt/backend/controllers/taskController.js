const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/tasks/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
exports.upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

exports.getAllTasks = async (req, res) => {
  try {
    const { status, priority, project, assignedTo, phase, search, page = 1, limit = 20, today } = req.query;
    const query = {};

    if (req.user.role === 'employee') query.assignedTo = req.user._id;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (project) query.project = project;
    if (phase) query.phase = phase;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) query.title = { $regex: search, $options: 'i' };
    if (today === 'true') {
      const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
      query.dueDate = { $gte: todayStart, $lte: todayEnd };
    }

    const skip = (page - 1) * limit;
    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'name status')
      .populate('createdBy', 'name')
      .sort({ dueDate: 1, order: 1 })
      .skip(skip).limit(parseInt(limit));

    res.json({ success: true, total, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'name status deadline')
      .populate('createdBy', 'name')
      .populate('workNotes.addedBy', 'name avatar');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, project, assignedTo, priority, phase, dueDate, estimatedHours, notes } = req.body;
    const assignedUsers = assignedTo ? JSON.parse(assignedTo) : [];
    const task = await Task.create({
      title, description, project, assignedTo: assignedUsers,
      priority, phase, dueDate, estimatedHours, notes, createdBy: req.user._id,
    });

    // Recalculate project progress
    await updateProjectProgress(project);

    // Notifications
    for (const userId of assignedUsers) {
      await Notification.create({ recipient: userId, title: 'New Task Assigned', message: `New task: "${title}"`, type: 'task_assigned', relatedTask: task._id, relatedProject: project });
      req.io.to(userId.toString()).emit('notification', { type: 'task_assigned', message: `New task assigned: ${title}` });
    }

    await ActivityLog.create({ user: req.user._id, action: 'created task', entity: 'task', entityId: task._id, entityName: title });
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, estimatedHours, actualHours, notes, assignedTo } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    // Employees can only update status, notes, hours
    if (req.user.role === 'employee') {
      task.status = status || task.status;
      task.actualHours = actualHours || task.actualHours;
      task.notes = notes || task.notes;
    } else {
      Object.assign(task, { title, description, status, priority, dueDate, estimatedHours, actualHours, notes });
      if (assignedTo) task.assignedTo = JSON.parse(assignedTo);
    }

    if (status === 'completed' && task.status !== 'completed') task.completedAt = new Date();
    await task.save();
    await updateProjectProgress(task.project);

    // Status change notification
    if (status && status !== task.status) {
      const projectDoc = await Project.findById(task.project);
      if (projectDoc) {
        projectDoc.assignedTo.forEach(async (userId) => {
          await Notification.create({ recipient: userId, title: 'Task Status Updated', message: `"${task.title}" is now ${status}`, type: 'status_changed', relatedTask: task._id });
        });
      }
    }

    await ActivityLog.create({ user: req.user._id, action: `updated task status to ${status}`, entity: 'task', entityId: task._id, entityName: task.title });
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addWorkNote = async (req, res) => {
  try {
    const { content } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    task.workNotes.push({ content, addedBy: req.user._id });
    await task.save();
    res.json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    await updateProjectProgress(task.project);
    res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Helper: Recalculate project progress based on completed tasks
async function updateProjectProgress(projectId) {
  const allTasks = await Task.find({ project: projectId });
  if (allTasks.length === 0) return;
  const completed = allTasks.filter(t => t.status === 'completed').length;
  const progress = Math.round((completed / allTasks.length) * 100);
  await Project.findByIdAndUpdate(projectId, { progress });
}

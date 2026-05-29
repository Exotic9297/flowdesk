const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');
const { generateProjectTasks } = require('../utils/autoTaskGenerator');
const multer = require('multer');
const path = require('path');

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/projects/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
exports.upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

exports.getAllProjects = async (req, res) => {
  try {
    const { status, priority, search, assignedTo, page = 1, limit = 10 } = req.query;
    const query = {};

    if (req.user.role === 'employee') query.assignedTo = req.user._id;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { clientName: { $regex: search, $options: 'i' } }];

    const skip = (page - 1) * limit;
    const total = await Project.countDocuments(query);
    const projects = await Project.find(query)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({ success: true, total, page: parseInt(page), pages: Math.ceil(total / limit), projects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('assignedTo', 'name email avatar designation')
      .populate('createdBy', 'name');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    const tasks = await Task.find({ project: project._id }).populate('assignedTo', 'name avatar');
    res.json({ success: true, project, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { name, description, clientName, type, priority, deadline, startDate, assignedTo, tags, budget, estimatedHours, autoGenerateTasks } = req.body;
    const assignedUsers = assignedTo ? JSON.parse(assignedTo) : [];

    const project = await Project.create({
      name, description, clientName, type: type || 'web', priority: priority || 'medium',
      deadline, startDate: startDate || Date.now(),
      assignedTo: assignedUsers, tags: tags ? JSON.parse(tags) : [],
      budget, estimatedHours, createdBy: req.user._id,
    });

    // Update users' assignedProjects
    if (assignedUsers.length > 0) {
      await User.updateMany({ _id: { $in: assignedUsers } }, { $addToSet: { assignedProjects: project._id } });

      // Send notifications
      const notifPromises = assignedUsers.map(userId =>
        Notification.create({
          recipient: userId, title: 'New Project Assigned',
          message: `You have been assigned to project: ${name}`,
          type: 'task_assigned', relatedProject: project._id,
        })
      );
      await Promise.all(notifPromises);

      // Emit socket notifications
      assignedUsers.forEach(userId => {
        req.io.to(userId.toString()).emit('notification', { message: `You have been assigned to project: ${name}` });
      });
    }

    // Auto-generate tasks if requested
    let generatedTasks = [];
    if (autoGenerateTasks === 'true' || autoGenerateTasks === true) {
      const taskTemplates = generateProjectTasks({ ...project.toObject(), type: type || 'web' }, assignedUsers);
      const taskDocs = taskTemplates.map(t => ({ ...t, project: project._id, createdBy: req.user._id }));
      generatedTasks = await Task.insertMany(taskDocs);
    }

    await ActivityLog.create({ user: req.user._id, action: 'created project', entity: 'project', entityId: project._id, entityName: name });
    res.status(201).json({ success: true, project, generatedTasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { name, description, clientName, status, priority, deadline, assignedTo, progress, budget } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });

    const assignedUsers = assignedTo ? JSON.parse(assignedTo) : project.assignedTo;
    if (status === 'completed' && project.status !== 'completed') {
      project.completedAt = new Date();
      // Notify team
      assignedUsers.forEach(async (userId) => {
        await Notification.create({ recipient: userId, title: 'Project Completed!', message: `Project "${name || project.name}" has been marked as completed.`, type: 'project_completed', relatedProject: project._id });
        req.io.to(userId.toString()).emit('notification', { message: `Project "${name || project.name}" completed!` });
      });
    }

    Object.assign(project, { name, description, clientName, status, priority, deadline, assignedTo: assignedUsers, progress, budget });
    project.isDelayed = project.deadline && project.status !== 'completed' && new Date() > new Date(project.deadline);
    await project.save();
    await ActivityLog.create({ user: req.user._id, action: `updated project to ${status || project.status}`, entity: 'project', entityId: project._id, entityName: project.name });
    res.json({ success: true, project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    await Task.deleteMany({ project: req.params.id });
    await ActivityLog.create({ user: req.user._id, action: 'deleted project', entity: 'project', entityId: project._id, entityName: project.name });
    res.json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.uploadProjectFile = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });
    project.files.push({ name: req.file.originalname, url: `/uploads/projects/${req.file.filename}`, uploadedBy: req.user._id });
    await project.save();
    res.json({ success: true, file: project.files[project.files.length - 1] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

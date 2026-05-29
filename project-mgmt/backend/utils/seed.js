require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');

const hashPassword = (plain) => bcrypt.hash(plain, 12);

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});

  // Create admin
  const admin = await User.create({
    name: 'Admin User', email: 'admin@company.com', password: 'admin123',
    role: 'admin', department: 'Management', designation: 'Project Manager',
  });

  // insertMany skips pre('save') hooks — hash passwords explicitly
  const empPassword = await hashPassword('emp123');
  const employeeData = [
    { name: 'Rahul Sharma', email: 'rahul@company.com', password: empPassword, role: 'employee', department: 'Development', designation: 'Full Stack Developer', skills: ['React', 'Node.js', 'MongoDB'] },
    { name: 'Priya Patel', email: 'priya@company.com', password: empPassword, role: 'employee', department: 'Design', designation: 'UI/UX Designer', skills: ['Figma', 'Adobe XD', 'Tailwind'] },
    { name: 'Amit Shah', email: 'amit@company.com', password: empPassword, role: 'employee', department: 'Development', designation: 'Backend Developer', skills: ['Node.js', 'Python', 'MongoDB'] },
    { name: 'Neha Gupta', email: 'neha@company.com', password: empPassword, role: 'employee', department: 'Testing', designation: 'QA Engineer', skills: ['Selenium', 'Cypress', 'Manual Testing'] },
    { name: 'Karan Modi', email: 'karan@company.com', password: empPassword, role: 'employee', department: 'Development', designation: 'Frontend Developer', skills: ['React', 'Vue.js', 'CSS'] },
    { name: 'Deepa Joshi', email: 'deepa@company.com', password: empPassword, role: 'employee', department: 'Design', designation: 'Graphic Designer', skills: ['Illustrator', 'Photoshop', 'Figma'] },
  ];
  const employees = await User.insertMany(employeeData);

  const empIds = employees.map(e => e._id);

  // Create sample project
  const project = await Project.create({
    name: 'E-Commerce Platform', description: 'Full featured e-commerce website with admin panel',
    clientName: 'RetailX Corp', type: 'web', status: 'development', priority: 'high',
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    assignedTo: empIds.slice(0, 4), createdBy: admin._id, progress: 35,
    estimatedHours: 200, budget: 150000,
  });

  // Sample tasks
  await Task.insertMany([
    { title: 'Homepage Design', project: project._id, assignedTo: [employees[1]._id], status: 'completed', priority: 'high', phase: 'design', dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), estimatedHours: 8, createdBy: admin._id },
    { title: 'Product Listing Page', project: project._id, assignedTo: [employees[4]._id], status: 'in-progress', priority: 'high', phase: 'development', dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), estimatedHours: 12, createdBy: admin._id },
    { title: 'Cart & Checkout System', project: project._id, assignedTo: [employees[0]._id], status: 'pending', priority: 'urgent', phase: 'development', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), estimatedHours: 20, createdBy: admin._id },
    { title: 'Payment Gateway Integration', project: project._id, assignedTo: [employees[2]._id], status: 'pending', priority: 'high', phase: 'development', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), estimatedHours: 16, createdBy: admin._id },
    { title: 'Cross-browser Testing', project: project._id, assignedTo: [employees[3]._id], status: 'pending', priority: 'medium', phase: 'testing', dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), estimatedHours: 8, createdBy: admin._id },
  ]);

  console.log('✅ Seeding complete!');
  console.log('Admin: admin@company.com / admin123');
  console.log('Employee: rahul@company.com / emp123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

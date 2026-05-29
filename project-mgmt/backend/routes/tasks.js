// tasks.js
const express = require('express');
const router = express.Router();
const { getAllTasks, getTaskById, createTask, updateTask, deleteTask, addWorkNote, upload } = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getAllTasks);
router.get('/:id', protect, getTaskById);
router.post('/', protect, adminOnly, createTask);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, adminOnly, deleteTask);
router.post('/:id/notes', protect, addWorkNote);

module.exports = router;

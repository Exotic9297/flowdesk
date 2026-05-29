const express = require('express');
const router = express.Router();
const { getAllProjects, getProjectById, createProject, updateProject, deleteProject, uploadProjectFile, upload } = require('../controllers/projectController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getAllProjects);
router.get('/:id', protect, getProjectById);
router.post('/', protect, adminOnly, createProject);
router.put('/:id', protect, adminOnly, updateProject);
router.delete('/:id', protect, adminOnly, deleteProject);
router.post('/:id/upload', protect, upload.single('file'), uploadProjectFile);

module.exports = router;

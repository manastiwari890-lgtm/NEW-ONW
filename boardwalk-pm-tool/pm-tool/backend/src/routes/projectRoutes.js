const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/projectController');
const { listTasks, createTask } = require('../controllers/taskController');

router.use(protect);

router.get('/', listProjects);
router.post('/', createProject);
router.get('/:id', getProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

// Nested task routes for a given project
router.get('/:projectId/tasks', listTasks);
router.post('/:projectId/tasks', createTask);

module.exports = router;

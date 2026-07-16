const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { updateTask, reorderTasks, deleteTask } = require('../controllers/taskController');
const { listComments, createComment } = require('../controllers/commentController');

router.use(protect);

router.put('/reorder', reorderTasks);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

router.get('/:taskId/comments', listComments);
router.post('/:taskId/comments', createComment);

module.exports = router;

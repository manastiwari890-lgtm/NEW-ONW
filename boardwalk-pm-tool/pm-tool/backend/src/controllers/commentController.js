const Comment = require('../models/Comment');
const Task = require('../models/Task');
const { getAccessibleProject } = require('../utils/projectAccess');
const { notifyUser } = require('../utils/notify');
const { emitToProject } = require('../sockets');

// GET /api/tasks/:taskId/comments
const listComments = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const project = await getAccessibleProject(task.project, req.user._id);
    if (!project) return res.status(403).json({ message: 'Not authorized for this project' });

    const comments = await Comment.find({ task: task._id })
      .populate('author', 'name email avatarColor')
      .sort({ createdAt: 1 });
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load comments', error: err.message });
  }
};

// POST /api/tasks/:taskId/comments
const createComment = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const project = await getAccessibleProject(task.project, req.user._id);
    if (!project) return res.status(403).json({ message: 'Not authorized for this project' });

    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Comment text is required' });

    const comment = await Comment.create({ task: task._id, author: req.user._id, text: text.trim() });
    const populated = await comment.populate('author', 'name email avatarColor');

    // Notify the assignee and the task creator (if different from commenter)
    const notifyTargets = new Set();
    if (task.assignee) notifyTargets.add(task.assignee.toString());
    notifyTargets.add(task.createdBy.toString());

    for (const userId of notifyTargets) {
      await notifyUser({
        userId,
        excludeUserId: req.user._id,
        type: 'new_comment',
        message: `${req.user.name} commented on "${task.title}"`,
        project: project._id,
        task: task._id,
      });
    }

    emitToProject(project._id, 'comment:created', { taskId: task._id, comment: populated });
    res.status(201).json({ comment: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create comment', error: err.message });
  }
};

// DELETE /api/comments/:id
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own comments' });
    }
    const task = await Task.findById(comment.task);
    await comment.deleteOne();
    if (task) {
      emitToProject(task.project, 'comment:deleted', { taskId: task._id, commentId: comment._id });
    }
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete comment', error: err.message });
  }
};

module.exports = { listComments, createComment, deleteComment };

const Task = require('../models/Task');
const Comment = require('../models/Comment');
const { getAccessibleProject } = require('../utils/projectAccess');
const { notifyUser } = require('../utils/notify');
const { emitToProject } = require('../sockets');

// GET /api/projects/:projectId/tasks
const listTasks = async (req, res) => {
  try {
    const project = await getAccessibleProject(req.params.projectId, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const tasks = await Task.find({ project: project._id })
      .populate('assignee', 'name email avatarColor')
      .populate('createdBy', 'name email avatarColor')
      .sort({ order: 1, createdAt: 1 });
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load tasks', error: err.message });
  }
};

// POST /api/projects/:projectId/tasks
const createTask = async (req, res) => {
  try {
    const project = await getAccessibleProject(req.params.projectId, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const { title, description, priority, assignee, dueDate, status } = req.body;
    if (!title) return res.status(400).json({ message: 'Task title is required' });

    if (assignee) {
      const isMember =
        project.owner.toString() === assignee || project.members.some((m) => m.toString() === assignee);
      if (!isMember) {
        return res.status(400).json({ message: 'Assignee must be a member of the project' });
      }
    }

    const count = await Task.countDocuments({ project: project._id, status: status || 'todo' });

    const task = await Task.create({
      title,
      description,
      project: project._id,
      status: status || 'todo',
      priority,
      assignee: assignee || null,
      dueDate: dueDate || null,
      createdBy: req.user._id,
      order: count,
    });

    const populated = await task.populate('assignee createdBy', 'name email avatarColor');

    if (assignee) {
      await notifyUser({
        userId: assignee,
        excludeUserId: req.user._id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you to "${task.title}"`,
        project: project._id,
        task: task._id,
      });
    }

    emitToProject(project._id, 'task:created', populated);
    res.status(201).json({ task: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create task', error: err.message });
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const project = await getAccessibleProject(task.project, req.user._id);
    if (!project) return res.status(403).json({ message: 'Not authorized for this project' });

    const { title, description, status, priority, assignee, dueDate, order } = req.body;
    const previousAssignee = task.assignee ? task.assignee.toString() : null;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (order !== undefined) task.order = order;
    if (assignee !== undefined) task.assignee = assignee || null;

    await task.save();
    const populated = await task.populate('assignee createdBy', 'name email avatarColor');

    // Notify newly assigned person
    if (assignee && assignee !== previousAssignee) {
      await notifyUser({
        userId: assignee,
        excludeUserId: req.user._id,
        type: 'task_assigned',
        message: `${req.user.name} assigned you to "${task.title}"`,
        project: project._id,
        task: task._id,
      });
    }

    // Notify assignee of updates made by someone else (e.g. status change)
    if (task.assignee && task.assignee.toString() !== req.user._id.toString()) {
      await notifyUser({
        userId: task.assignee,
        excludeUserId: req.user._id,
        type: 'task_updated',
        message: `${req.user.name} updated "${task.title}"`,
        project: project._id,
        task: task._id,
      });
    }

    emitToProject(project._id, 'task:updated', populated);
    res.json({ task: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update task', error: err.message });
  }
};

// PUT /api/tasks/reorder - bulk update order/status after drag-and-drop
const reorderTasks = async (req, res) => {
  try {
    const { projectId, updates } = req.body; // updates: [{ id, status, order }]
    const project = await getAccessibleProject(projectId, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    await Promise.all(
      updates.map(({ id, status, order }) =>
        Task.findByIdAndUpdate(id, { status, order })
      )
    );

    const tasks = await Task.find({ project: project._id })
      .populate('assignee createdBy', 'name email avatarColor')
      .sort({ order: 1 });

    emitToProject(project._id, 'tasks:reordered', tasks);
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reorder tasks', error: err.message });
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const project = await getAccessibleProject(task.project, req.user._id);
    if (!project) return res.status(403).json({ message: 'Not authorized for this project' });

    await Comment.deleteMany({ task: task._id });
    await task.deleteOne();

    emitToProject(project._id, 'task:deleted', { taskId: task._id });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task', error: err.message });
  }
};

module.exports = { listTasks, createTask, updateTask, reorderTasks, deleteTask };

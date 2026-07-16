const Project = require('../models/Project');
const Task = require('../models/Task');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { getAccessibleProject } = require('../utils/projectAccess');
const { notifyUser } = require('../utils/notify');
const { emitToProject } = require('../sockets');

// GET /api/projects - all projects the user owns or is a member of
const listProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    })
      .populate('owner', 'name email avatarColor')
      .populate('members', 'name email avatarColor')
      .sort({ updatedAt: -1 });
    res.json({ projects });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load projects', error: err.message });
  }
};

// POST /api/projects
const createProject = async (req, res) => {
  try {
    const { name, description, color } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const project = await Project.create({
      name,
      description,
      color,
      owner: req.user._id,
      members: [req.user._id],
    });
    const populated = await project.populate('owner members', 'name email avatarColor');
    res.status(201).json({ project: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create project', error: err.message });
  }
};

// GET /api/projects/:id
const getProject = async (req, res) => {
  try {
    const project = await getAccessibleProject(req.params.id, req.user._id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const populated = await project.populate('owner members', 'name email avatarColor');
    res.json({ project: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load project', error: err.message });
  }
};

// PUT /api/projects/:id
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the project owner can edit this project' });
    }
    const { name, description, color } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (color) project.color = color;
    await project.save();

    const populated = await project.populate('owner members', 'name email avatarColor');
    emitToProject(project._id, 'project:updated', populated);
    res.json({ project: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update project', error: err.message });
  }
};

// DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the project owner can delete this project' });
    }

    const tasks = await Task.find({ project: project._id }, '_id');
    const taskIds = tasks.map((t) => t._id);
    await Comment.deleteMany({ task: { $in: taskIds } });
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    emitToProject(project._id, 'project:deleted', { projectId: project._id });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete project', error: err.message });
  }
};

// POST /api/projects/:id/members - invite by email
const addMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the project owner can add members' });
    }

    const { email } = req.body;
    const invitee = await User.findOne({ email: email?.toLowerCase() });
    if (!invitee) return res.status(404).json({ message: 'No user found with that email' });

    if (project.members.some((m) => m.toString() === invitee._id.toString())) {
      return res.status(409).json({ message: 'User is already a member of this project' });
    }

    project.members.push(invitee._id);
    await project.save();
    const populated = await project.populate('owner members', 'name email avatarColor');

    await notifyUser({
      userId: invitee._id,
      type: 'added_to_project',
      message: `${req.user.name} added you to the project "${project.name}"`,
      project: project._id,
    });

    emitToProject(project._id, 'project:updated', populated);
    res.status(201).json({ project: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add member', error: err.message });
  }
};

// DELETE /api/projects/:id/members/:userId
const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the project owner can remove members' });
    }
    if (req.params.userId === project.owner.toString()) {
      return res.status(400).json({ message: 'The owner cannot be removed from the project' });
    }

    project.members = project.members.filter((m) => m.toString() !== req.params.userId);
    await project.save();
    const populated = await project.populate('owner members', 'name email avatarColor');
    emitToProject(project._id, 'project:updated', populated);
    res.json({ project: populated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove member', error: err.message });
  }
};

module.exports = {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};

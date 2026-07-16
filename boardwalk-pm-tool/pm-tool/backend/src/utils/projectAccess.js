const Project = require('../models/Project');

// Returns the project if the user is the owner or a member, otherwise null
const getAccessibleProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const isMember =
    project.owner.toString() === userId.toString() ||
    project.members.some((m) => m.toString() === userId.toString());
  return isMember ? project : null;
};

module.exports = { getAccessibleProject };

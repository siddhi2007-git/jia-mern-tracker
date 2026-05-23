import Project from '../models/Project.js';

/** Normalize populated or raw ObjectId refs to a string id */
const refId = (ref) => {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  if (ref._id) return ref._id.toString();
  return ref.toString();
};

export const getProjectMember = (project, userId) => {
  const id = userId.toString();
  if (refId(project.owner) === id) {
    return { user: project.owner, role: 'admin' };
  }
  return project.members.find((m) => refId(m.user) === id);
};

export const canAccessProject = (project, userId) => !!getProjectMember(project, userId);

export const isProjectAdmin = (project, userId) => {
  const member = getProjectMember(project, userId);
  return member?.role === 'admin';
};

export const loadProject = async (projectId, userId) => {
  const project = await Project.findById(projectId)
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar');
  if (!project) return { error: 'Project not found', status: 404 };
  if (!canAccessProject(project, userId)) {
    return { error: 'Access denied', status: 403 };
  }
  return { project };
};

export const attachIssueKey = (issue, projectKey) => {
  const obj = issue.toObject ? issue.toObject() : { ...issue };
  obj.key = `${projectKey}-${obj.issueNumber}`;
  return obj;
};

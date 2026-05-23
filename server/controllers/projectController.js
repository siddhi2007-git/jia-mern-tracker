import Project from '../models/Project.js';
import Issue from '../models/Issue.js';
import Sprint from '../models/Sprint.js';
import User from '../models/User.js';
import { canAccessProject, getProjectMember, loadProject } from '../utils/projectAccess.js';

export const createProject = async (req, res) => {
  try {
    const { name, key, description } = req.body;
    if (!name || !key) {
      return res.status(400).json({ message: 'Name and project key are required' });
    }
    const projectKey = key.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (projectKey.length < 2) {
      return res.status(400).json({ message: 'Project key must be 2-6 letters' });
    }
    const exists = await Project.findOne({ key: projectKey });
    if (exists) return res.status(400).json({ message: 'Project key already exists' });

    const project = await Project.create({
      name,
      key: projectKey,
      description: description || '',
      owner: req.user._id,
      members: [],
    });
    await project.populate('owner', 'name email avatar');
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    const userId = req.user._id;
    const projects = await Project.find({
      $or: [{ owner: userId }, { 'members.user': userId }],
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort('-updatedAt');

    const enriched = await Promise.all(
      projects.map(async (p) => {
        const issueCount = await Issue.countDocuments({ project: p._id });
        const activeSprint = await Sprint.findOne({ project: p._id, status: 'active' });
        return { ...p.toObject(), issueCount, activeSprint };
      })
    );
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getProject = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.id, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const [issueCount, sprintCount, issuesByStatus] = await Promise.all([
      Issue.countDocuments({ project: project._id }),
      Sprint.countDocuments({ project: project._id }),
      Issue.aggregate([
        { $match: { project: project._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const memberRole = getProjectMember(project, req.user._id)?.role || 'member';
    res.json({
      ...project.toObject(),
      issueCount,
      sprintCount,
      issuesByStatus,
      currentUserRole: memberRole,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.id, req.user._id);
    if (error) return res.status(status).json({ message: error });
    const member = getProjectMember(project, req.user._id);
    if (member?.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update project settings' });
    }
    const { name, description } = req.body;
    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addMember = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.id, req.user._id);
    if (error) return res.status(status).json({ message: error });
    const member = getProjectMember(project, req.user._id);
    if (member?.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can add members' });
    }
    const { email, role = 'member' } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (canAccessProject(project, user._id)) {
      return res.status(400).json({ message: 'User is already a member' });
    }
    project.members.push({ user: user._id, role: role === 'admin' ? 'admin' : 'member' });
    await project.save();
    await project.populate('members.user', 'name email avatar');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const q = req.query.q || '';
    if (q.length < 2) return res.json([]);
    const users = await User.find({
      email: { $regex: q, $options: 'i' },
      _id: { $ne: req.user._id },
    })
      .select('name email avatar')
      .limit(8);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

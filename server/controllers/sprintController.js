import Sprint from '../models/Sprint.js';
import Issue from '../models/Issue.js';
import { isProjectAdmin, loadProject } from '../utils/projectAccess.js';

export const getSprints = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.projectId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const sprints = await Sprint.find({ project: project._id }).sort('-createdAt');
    const withCounts = await Promise.all(
      sprints.map(async (s) => {
        const issueCount = await Issue.countDocuments({ sprint: s._id });
        return { ...s.toObject(), issueCount };
      })
    );
    res.json(withCounts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createSprint = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.projectId, req.user._id);
    if (error) return res.status(status).json({ message: error });
    if (!isProjectAdmin(project, req.user._id)) {
      return res.status(403).json({ message: 'Only admins can create sprints' });
    }

    const { name, goal, startDate, endDate } = req.body;
    if (!name) return res.status(400).json({ message: 'Sprint name is required' });

    const sprint = await Sprint.create({
      project: project._id,
      name,
      goal: goal || '',
      startDate,
      endDate,
      status: 'planned',
    });
    res.status(201).json(sprint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const startSprint = async (req, res) => {
  try {
    const sprint = await Sprint.findById(req.params.id);
    if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

    const { project, error, status } = await loadProject(sprint.project, req.user._id);
    if (error) return res.status(status).json({ message: error });
    if (!isProjectAdmin(project, req.user._id)) {
      return res.status(403).json({ message: 'Only admins can start sprints' });
    }

    await Sprint.updateMany({ project: project._id, status: 'active' }, { status: 'completed' });
    sprint.status = 'active';
    if (!sprint.startDate) sprint.startDate = new Date();
    await sprint.save();

    await Issue.updateMany(
      { sprint: sprint._id, status: 'backlog' },
      { status: 'todo' }
    );

    res.json(sprint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const completeSprint = async (req, res) => {
  try {
    const sprint = await Sprint.findById(req.params.id);
    if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

    const { project, error, status } = await loadProject(sprint.project, req.user._id);
    if (error) return res.status(status).json({ message: error });
    if (!isProjectAdmin(project, req.user._id)) {
      return res.status(403).json({ message: 'Only admins can complete sprints' });
    }

    sprint.status = 'completed';
    if (!sprint.endDate) sprint.endDate = new Date();
    await sprint.save();

    const incomplete = await Issue.find({
      sprint: sprint._id,
      status: { $nin: ['done'] },
    });
    for (const issue of incomplete) {
      issue.sprint = null;
      issue.status = 'backlog';
      await issue.save();
    }

    res.json({ sprint, movedToBacklog: incomplete.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateSprint = async (req, res) => {
  try {
    const sprint = await Sprint.findById(req.params.id);
    if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

    const { project, error, status } = await loadProject(sprint.project, req.user._id);
    if (error) return res.status(status).json({ message: error });
    if (!isProjectAdmin(project, req.user._id)) {
      return res.status(403).json({ message: 'Only admins can update sprints' });
    }

    const { name, goal, startDate, endDate } = req.body;
    if (name) sprint.name = name;
    if (goal !== undefined) sprint.goal = goal;
    if (startDate !== undefined) sprint.startDate = startDate;
    if (endDate !== undefined) sprint.endDate = endDate;
    await sprint.save();
    res.json(sprint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

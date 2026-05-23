import Issue from '../models/Issue.js';
import Project from '../models/Project.js';
import { attachIssueKey, loadProject } from '../utils/projectAccess.js';

const populateIssue = (query) =>
  query
    .populate('assignee', 'name email avatar')
    .populate('reporter', 'name email avatar')
    .populate('sprint', 'name status');

export const getProjectIssues = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.projectId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const filter = { project: project._id };
    if (req.query.sprint === 'backlog') filter.sprint = null;
    if (req.query.sprint && req.query.sprint !== 'backlog') filter.sprint = req.query.sprint;
    if (req.query.status) filter.status = req.query.status;

    const issues = await populateIssue(
      Issue.find(filter).sort({ boardOrder: 1, createdAt: -1 })
    );
    res.json(issues.map((i) => attachIssueKey(i, project.key)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createIssue = async (req, res) => {
  try {
    const { project, error, status } = await loadProject(req.params.projectId, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const projectDoc = await Project.findById(project._id);
    projectDoc.issueCounter += 1;
    await projectDoc.save();

    const { title, description, type, priority, status: issueStatus, assignee, sprint } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const issue = await Issue.create({
      project: project._id,
      issueNumber: projectDoc.issueCounter,
      title,
      description: description || '',
      type: type || 'task',
      priority: priority || 'medium',
      status: issueStatus || 'backlog',
      assignee: assignee || null,
      reporter: req.user._id,
      sprint: sprint || null,
    });

    const populated = await populateIssue(Issue.findById(issue._id));
    res.status(201).json(attachIssueKey(populated, project.key));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getIssue = async (req, res) => {
  try {
    const issue = await populateIssue(Issue.findById(req.params.id));
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const { project, error, status } = await loadProject(issue.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    res.json(attachIssueKey(issue, project.key));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const { project, error, status } = await loadProject(issue.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const fields = ['title', 'description', 'type', 'priority', 'status', 'assignee', 'sprint', 'boardOrder'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) issue[f] = req.body[f];
    });
    if (req.body.sprint === '') issue.sprint = null;
    await issue.save();

    const populated = await populateIssue(Issue.findById(issue._id));
    res.json(attachIssueKey(populated, project.key));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateIssueStatus = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const { project, error, status: httpStatus } = await loadProject(issue.project, req.user._id);
    if (error) return res.status(httpStatus).json({ message: error });

    const { status, boardOrder } = req.body;
    if (status) issue.status = status;
    if (boardOrder !== undefined) issue.boardOrder = boardOrder;
    await issue.save();

    const populated = await populateIssue(Issue.findById(issue._id));
    res.json(attachIssueKey(populated, project.key));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const { error, status } = await loadProject(issue.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    await issue.deleteOne();
    res.json({ message: 'Issue deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

import Comment from '../models/Comment.js';
import Issue from '../models/Issue.js';
import { loadProject } from '../utils/projectAccess.js';

export const getComments = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.issueId);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const { error, status } = await loadProject(issue.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const comments = await Comment.find({ issue: issue._id })
      .populate('author', 'name email avatar')
      .sort('createdAt');
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addComment = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.issueId);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const { error, status } = await loadProject(issue.project, req.user._id);
    if (error) return res.status(status).json({ message: error });

    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Comment text is required' });

    const comment = await Comment.create({
      issue: issue._id,
      author: req.user._id,
      text: text.trim(),
    });
    await comment.populate('author', 'name email avatar');
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

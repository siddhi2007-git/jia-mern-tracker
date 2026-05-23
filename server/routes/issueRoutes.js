import express from 'express';
import {
  getProjectIssues,
  createIssue,
  getIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
} from '../controllers/issueController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/project/:projectId', getProjectIssues);
router.post('/project/:projectId', createIssue);
router.get('/:id', getIssue);
router.put('/:id', updateIssue);
router.patch('/:id/status', updateIssueStatus);
router.delete('/:id', deleteIssue);

export default router;

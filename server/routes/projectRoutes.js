import express from 'express';
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  addMember,
  searchUsers,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/users/search', searchUsers);
router.route('/').get(getProjects).post(createProject);
router.route('/:id').get(getProject).put(updateProject);
router.post('/:id/members', addMember);

export default router;

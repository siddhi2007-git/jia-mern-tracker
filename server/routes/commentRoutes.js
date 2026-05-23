import express from 'express';
import { getComments, addComment } from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/issue/:issueId', getComments);
router.post('/issue/:issueId', addComment);

export default router;

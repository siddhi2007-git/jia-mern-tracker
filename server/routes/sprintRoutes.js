import express from 'express';
import {
  getSprints,
  createSprint,
  startSprint,
  completeSprint,
  updateSprint,
} from '../controllers/sprintController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/project/:projectId', getSprints);
router.post('/project/:projectId', createSprint);
router.put('/:id', updateSprint);
router.post('/:id/start', startSprint);
router.post('/:id/complete', completeSprint);

export default router;

import { Router } from 'express';
import {
  listApplications,
  getStats,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import { validateApplication, validateApplicationUpdate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Every application route requires a logged-in user.
router.use(protect);

router.route('/').get(listApplications).post(validateApplication, createApplication);
router.get('/stats', getStats); // must come before '/:id', or "stats" would be treated as an id
router
  .route('/:id')
  .get(getApplication)
  .put(validateApplicationUpdate, updateApplication)
  .delete(deleteApplication);

export default router;

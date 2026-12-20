import { Router } from 'express';
import { createApplication, deleteApplication, getApplication, getApplicationStats, listApplications, requireDatabase, updateApplication } from '../controllers/applicationController.js';

const router = Router();
router.use(requireDatabase);
router.get('/stats', getApplicationStats);
router.get('/', listApplications);
router.post('/', createApplication);
router.get('/:id', getApplication);
router.put('/:id', updateApplication);
router.delete('/:id', deleteApplication);
export default router;

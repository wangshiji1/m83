import { Router } from 'express';
import * as sessionController from '../controllers/sessionController.js';

const router = Router();

router.get('/', sessionController.getAllSessions);
router.get('/calendar', sessionController.getCalendarData);
router.get('/:id', sessionController.getSessionById);
router.get('/:id/seats', sessionController.getSessionSeats);
router.post('/', sessionController.createSession);
router.put('/:id', sessionController.updateSession);
router.delete('/:id', sessionController.deleteSession);

export default router;

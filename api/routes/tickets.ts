import { Router } from 'express';
import * as ticketController from '../controllers/ticketController.js';

const router = Router();

router.post('/verify', ticketController.verifyTicket);
router.post('/:id/checkin', ticketController.checkIn);
router.get('/checkin-log', ticketController.getCheckInLog);

export default router;

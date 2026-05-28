import { Router } from 'express';
import * as hallController from '../controllers/hallController.js';

const router = Router();

router.get('/', hallController.getAllHalls);
router.get('/:id', hallController.getHallById);
router.post('/', hallController.createHall);
router.put('/:id', hallController.updateHall);
router.delete('/:id', hallController.deleteHall);
router.get('/:id/seats', hallController.getHallSeats);
router.put('/:id/seats', hallController.updateHallSeats);

export default router;

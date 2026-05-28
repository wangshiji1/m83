import { Router } from 'express';
import { recommendationController } from '../controllers/recommendationController.js';

const router = Router();

router.get('/schedule', recommendationController.getScheduleRecommendations);
router.get('/hall/:hallId/occupancy', recommendationController.getHallOccupancyStats);
router.get('/timeslot-performance', recommendationController.getTimeSlotPerformance);

export default router;

import { Router } from 'express';
import * as statsController from '../controllers/statsController.js';

const router = Router();

router.get('/dashboard', statsController.getDashboard);
router.get('/box-office', statsController.getBoxOffice);
router.get('/movie-rank', statsController.getMovieRank);
router.get('/hall-usage', statsController.getHallUsage);
router.post('/export', statsController.exportReport);

export default router;

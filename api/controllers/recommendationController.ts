import type { Request, Response } from 'express';
import { RecommendationService } from '../services/RecommendationService.js';

export const recommendationController = {
  getScheduleRecommendations: async (req: Request, res: Response) => {
    try {
      const { date } = req.query;
      const recommendations = RecommendationService.getScheduleRecommendations(date as string);
      res.json({ success: true, data: recommendations });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getHallOccupancyStats: async (req: Request, res: Response) => {
    try {
      const { hallId } = req.params;
      const { days = 30 } = req.query;
      const stats = RecommendationService.getHallOccupancyStats(
        parseInt(hallId),
        parseInt(days as string)
      );
      res.json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getTimeSlotPerformance: async (req: Request, res: Response) => {
    try {
      const { days = 30 } = req.query;
      const performance = RecommendationService.getTimeSlotPerformance(parseInt(days as string));
      res.json({ success: true, data: performance });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },
};

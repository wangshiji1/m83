import type { Request, Response } from 'express';
import { MarketingService } from '../services/MarketingService.js';

export const marketingController = {
  getAllPromotions: async (req: Request, res: Response) => {
    try {
      const { status } = req.query;
      const promotions = MarketingService.getAllPromotions(status as string);
      res.json({ success: true, data: promotions });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getPromotionById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const promotion = MarketingService.getPromotionById(parseInt(id));
      if (!promotion) {
        res.status(404).json({ success: false, error: '活动不存在' });
        return;
      }
      res.json({ success: true, data: promotion });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  createPromotion: async (req: Request, res: Response) => {
    try {
      const promotion = MarketingService.createPromotion(req.body);
      res.json({ success: true, data: promotion });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  updatePromotion: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = MarketingService.updatePromotion(parseInt(id), req.body);
      res.json({ success, data: success ? '更新成功' : '更新失败' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  deletePromotion: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = MarketingService.deletePromotion(parseInt(id));
      res.json({ success, data: success ? '删除成功' : '删除失败' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getAvailablePromotions: async (req: Request, res: Response) => {
    try {
      const { sessionId, movieId, hallId } = req.query;
      const promotions = MarketingService.getAvailablePromotions(
        sessionId ? parseInt(sessionId as string) : undefined,
        movieId ? parseInt(movieId as string) : undefined,
        hallId ? parseInt(hallId as string) : undefined
      );
      res.json({ success: true, data: promotions });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  calculateDiscount: async (req: Request, res: Response) => {
    try {
      const { amount, sessionId, movieId, hallId } = req.body;
      const result = MarketingService.calculateDiscount(
        amount,
        sessionId,
        movieId,
        hallId
      );
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getAllCoupons: async (req: Request, res: Response) => {
    try {
      const { status } = req.query;
      const coupons = MarketingService.getAllCoupons(status as string);
      res.json({ success: true, data: coupons });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  createCoupon: async (req: Request, res: Response) => {
    try {
      const coupon = MarketingService.createCoupon(req.body);
      res.json({ success: true, data: coupon });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  updateCoupon: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = MarketingService.updateCoupon(parseInt(id), req.body);
      res.json({ success, data: success ? '更新成功' : '更新失败' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  deleteCoupon: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = MarketingService.deleteCoupon(parseInt(id));
      res.json({ success, data: success ? '删除成功' : '删除失败' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  distributeCoupon: async (req: Request, res: Response) => {
    try {
      const { userId, couponId } = req.body;
      const success = MarketingService.distributeCouponToUser(userId, couponId);
      res.json({ success, data: success ? '发放成功' : '发放失败' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  getUserCoupons: async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const { status } = req.query;
      const coupons = MarketingService.getUserCoupons(parseInt(userId), status as string);
      res.json({ success: true, data: coupons });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  },
};

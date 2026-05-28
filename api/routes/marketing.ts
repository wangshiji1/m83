import { Router } from 'express';
import { marketingController } from '../controllers/marketingController.js';

const router = Router();

router.get('/promotions', marketingController.getAllPromotions);
router.get('/promotions/:id', marketingController.getPromotionById);
router.post('/promotions', marketingController.createPromotion);
router.put('/promotions/:id', marketingController.updatePromotion);
router.delete('/promotions/:id', marketingController.deletePromotion);
router.get('/promotions/available', marketingController.getAvailablePromotions);
router.post('/promotions/calculate', marketingController.calculateDiscount);

router.get('/coupons', marketingController.getAllCoupons);
router.post('/coupons', marketingController.createCoupon);
router.put('/coupons/:id', marketingController.updateCoupon);
router.delete('/coupons/:id', marketingController.deleteCoupon);
router.post('/coupons/distribute', marketingController.distributeCoupon);
router.get('/coupons/user/:userId', marketingController.getUserCoupons);

export default router;

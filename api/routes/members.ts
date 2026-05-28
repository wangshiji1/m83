import { Router } from 'express';
import * as memberController from '../controllers/memberController.js';

const router = Router();

router.get('/', memberController.getAllMembers);
router.get('/levels', memberController.getMemberLevels);
router.get('/:id', memberController.getMemberById);
router.get('/user/:userId', memberController.getMemberByUserId);
router.post('/', memberController.createMember);
router.put('/:id', memberController.updateMember);
router.put('/levels/:id', memberController.updateMemberLevel);

router.get('/coupons/all', memberController.getAllCoupons);
router.post('/coupons', memberController.createCoupon);
router.post('/coupons/:id/issue', memberController.issueCoupon);
router.get('/user/:userId/coupons', memberController.getUserCoupons);

router.get('/points/rules', memberController.getPointRules);
router.put('/points/rules/:id', memberController.updatePointRule);
router.get('/points/products', memberController.getPointProducts);
router.post('/points/products', memberController.createPointProduct);
router.put('/points/products/:id', memberController.updatePointProduct);
router.delete('/points/products/:id', memberController.deletePointProduct);
router.post('/points/redeem', memberController.redeemProduct);
router.get('/points/records/:memberId?', memberController.getPointRecords);
router.get('/exchange/records/:memberId?', memberController.getExchangeRecords);
router.post('/points/add', memberController.addPoints);
router.post('/points/calculate', memberController.calculatePoints);

export default router;

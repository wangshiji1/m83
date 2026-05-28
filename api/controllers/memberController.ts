import type { Request, Response } from 'express';
import { MemberService } from '../services/MemberService.js';
import { MarketingService } from '../services/MarketingService.js';
import type { MemberLevel, UserCouponStatus } from '../../shared/types.js';

export const getAllMembers = (req: Request, res: Response) => {
  try {
    const { level } = req.query;
    const members = MemberService.getAll(level as MemberLevel);
    
    res.json({
      success: true,
      data: members
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取会员列表失败'
    });
  }
};

export const getMemberById = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const member = MemberService.getById(parseInt(id));
    
    if (!member) {
      return res.status(404).json({
        success: false,
        error: '会员不存在'
      });
    }
    
    res.json({
      success: true,
      data: member
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取会员详情失败'
    });
  }
};

export const getMemberByUserId = (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const member = MemberService.getByUserId(parseInt(userId));
    
    if (!member) {
      return res.status(404).json({
        success: false,
        error: '会员不存在'
      });
    }
    
    res.json({
      success: true,
      data: member
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取会员详情失败'
    });
  }
};

export const createMember = (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    const member = MemberService.create(userId);
    
    res.json({
      success: true,
      data: member,
      message: '会员注册成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '注册会员失败'
    });
  }
};

export const updateMember = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const member = MemberService.update(parseInt(id), req.body);
    
    if (!member) {
      return res.status(404).json({
        success: false,
        error: '会员不存在'
      });
    }
    
    res.json({
      success: true,
      data: member,
      message: '更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新会员失败'
    });
  }
};

export const getMemberLevels = (req: Request, res: Response) => {
  try {
    const levels = MemberService.getLevels();
    
    res.json({
      success: true,
      data: levels
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取会员等级失败'
    });
  }
};

export const updateMemberLevel = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const level = MemberService.updateLevel(parseInt(id), req.body);
    
    if (!level) {
      return res.status(404).json({
        success: false,
        error: '等级规则不存在'
      });
    }
    
    res.json({
      success: true,
      data: level,
      message: '更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新等级规则失败'
    });
  }
};

export const getAllCoupons = (req: Request, res: Response) => {
  try {
    const coupons = MarketingService.getAllCoupons();
    
    res.json({
      success: true,
      data: coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取优惠券列表失败'
    });
  }
};

export const createCoupon = (req: Request, res: Response) => {
  try {
    const coupon = MarketingService.createCoupon(req.body);
    
    res.json({
      success: true,
      data: coupon,
      message: '创建优惠券成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建优惠券失败'
    });
  }
};

export const issueCoupon = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const userCoupon = MarketingService.distributeCouponToUser(userId, parseInt(id));
    
    res.json({
      success: true,
      data: userCoupon,
      message: '发放成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '发放失败'
    });
  }
};

export const getUserCoupons = (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { status } = req.query;
    const coupons = MarketingService.getUserCoupons(parseInt(userId), status as string);
    
    res.json({
      success: true,
      data: coupons
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户优惠券失败'
    });
  }
};

export const getPointRules = (req: Request, res: Response) => {
  try {
    const rules = MemberService.getPointRules();
    res.json({ success: true, data: rules });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取积分规则失败' });
  }
};

export const updatePointRule = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = MemberService.updatePointRule(parseInt(id), req.body);
    res.json({ success, data: success ? '更新成功' : '更新失败' });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新积分规则失败' });
  }
};

export const getPointProducts = (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const products = MemberService.getPointProducts(status as string);
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取积分商品失败' });
  }
};

export const createPointProduct = (req: Request, res: Response) => {
  try {
    const product = MemberService.createPointProduct(req.body);
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建积分商品失败' });
  }
};

export const updatePointProduct = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = MemberService.updatePointProduct(parseInt(id), req.body);
    res.json({ success, data: success ? '更新成功' : '更新失败' });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新积分商品失败' });
  }
};

export const deletePointProduct = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = MemberService.deletePointProduct(parseInt(id));
    res.json({ success, data: success ? '删除成功' : '删除失败' });
  } catch (error) {
    res.status(500).json({ success: false, error: '删除积分商品失败' });
  }
};

export const redeemProduct = (req: Request, res: Response) => {
  try {
    const { memberId, productId } = req.body;
    const result = MemberService.redeemProduct(memberId, productId);
    res.json({ success: result.success, data: result.product, error: result.error });
  } catch (error) {
    res.status(500).json({ success: false, error: '兑换失败' });
  }
};

export const getPointRecords = (req: Request, res: Response) => {
  try {
    const { memberId } = req.params;
    const { limit = 50 } = req.query;
    const records = MemberService.getPointRecords(
      memberId ? parseInt(memberId) : undefined,
      parseInt(limit as string)
    );
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取积分记录失败' });
  }
};

export const getExchangeRecords = (req: Request, res: Response) => {
  try {
    const { memberId } = req.params;
    const { limit = 50 } = req.query;
    const records = MemberService.getExchangeRecords(
      memberId ? parseInt(memberId) : undefined,
      parseInt(limit as string)
    );
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取兑换记录失败' });
  }
};

export const addPoints = (req: Request, res: Response) => {
  try {
    const { memberId, points, reason, orderId } = req.body;
    const success = MemberService.addPoints(memberId, points, reason, orderId);
    res.json({ success, data: success ? '积分添加成功' : '积分添加失败' });
  } catch (error) {
    res.status(500).json({ success: false, error: '添加积分失败' });
  }
};

export const calculatePoints = (req: Request, res: Response) => {
  try {
    const { amount, sessionCount = 1 } = req.body;
    const points = MemberService.calculatePointsFromOrder(amount, sessionCount);
    res.json({ success: true, data: { points } });
  } catch (error) {
    res.status(500).json({ success: false, error: '计算积分失败' });
  }
};

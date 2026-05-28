import type { Request, Response } from 'express';
import { OrderService } from '../services/OrderService.js';
import type { OrderStatus } from '../../shared/types.js';

export const getAllOrders = (req: Request, res: Response) => {
  try {
    const { userId, sessionId, status } = req.query;
    const orders = OrderService.getAll({
      userId: userId ? parseInt(userId as string) : undefined,
      sessionId: sessionId ? parseInt(sessionId as string) : undefined,
      status: status as OrderStatus
    });
    
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取订单列表失败'
    });
  }
};

export const getOrderById = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = OrderService.getById(parseInt(id));
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: '订单不存在'
      });
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取订单详情失败'
    });
  }
};

export const createOrder = (req: Request, res: Response) => {
  try {
    const order = OrderService.create(req.body);
    
    res.json({
      success: true,
      data: order,
      message: '创建订单成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '创建订单失败'
    });
  }
};

export const payOrder = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { payMethod } = req.body;
    const order = OrderService.pay(parseInt(id), payMethod);
    
    res.json({
      success: true,
      data: order,
      message: '支付成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '支付失败'
    });
  }
};

export const refundOrder = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    OrderService.refund(parseInt(id));
    
    res.json({
      success: true,
      message: '退票成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '退票失败'
    });
  }
};

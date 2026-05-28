import type { Request, Response } from 'express';
import { AuthService } from '../services/AuthService.js';

export const login = (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    const user = AuthService.login(username, password);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: '用户名或密码错误'
      });
    }
    
    res.json({
      success: true,
      data: user,
      message: '登录成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '登录失败'
    });
  }
};

export const register = (req: Request, res: Response) => {
  try {
    const { username, password, name, phone } = req.body;
    const user = AuthService.register(username, password, name, phone);
    
    res.json({
      success: true,
      data: user,
      message: '注册成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || '注册失败'
    });
  }
};

export const getCurrentUser = (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.headers['x-user-id'] as string);
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '未登录'
      });
    }
    
    const user = AuthService.getById(userId);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户信息失败'
    });
  }
};

import type { Request, Response } from 'express';
import { SessionService } from '../services/SessionService.js';
import type { SessionStatus } from '../../shared/types.js';

export const getAllSessions = (req: Request, res: Response) => {
  try {
    const { date, hallId, movieId, status } = req.query;
    const sessions = SessionService.getAll({
      date: date as string,
      hallId: hallId ? parseInt(hallId as string) : undefined,
      movieId: movieId ? parseInt(movieId as string) : undefined,
      status: status as SessionStatus
    });
    
    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取场次列表失败'
    });
  }
};

export const getSessionById = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = SessionService.getById(parseInt(id));
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: '场次不存在'
      });
    }
    
    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取场次详情失败'
    });
  }
};

export const createSession = (req: Request, res: Response) => {
  try {
    const session = SessionService.create(req.body);
    
    res.json({
      success: true,
      data: session,
      message: '创建成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '创建场次失败'
    });
  }
};

export const updateSession = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = SessionService.update(parseInt(id), req.body);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: '场次不存在'
      });
    }
    
    res.json({
      success: true,
      data: session,
      message: '更新成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '更新场次失败'
    });
  }
};

export const deleteSession = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = SessionService.delete(parseInt(id));
    
    if (!success) {
      return res.status(404).json({
        success: false,
        error: '场次不存在'
      });
    }
    
    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除场次失败'
    });
  }
};

export const getCalendarData = (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = SessionService.getCalendarData(
      startDate as string || new Date().toISOString().split('T')[0],
      endDate as string || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取排片日历失败'
    });
  }
};

export const getSessionSeats = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = SessionService.getSessionSeats(parseInt(id));
    
    if (!data) {
      return res.status(404).json({
        success: false,
        error: '场次不存在'
      });
    }
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取座位状态失败'
    });
  }
};

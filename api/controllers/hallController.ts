import type { Request, Response } from 'express';
import { HallService } from '../services/HallService.js';
import type { HallStatus } from '../../shared/types.js';

export const getAllHalls = (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const halls = HallService.getAll(status as HallStatus);
    
    res.json({
      success: true,
      data: halls
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取影厅列表失败'
    });
  }
};

export const getHallById = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const hall = HallService.getById(parseInt(id));
    
    if (!hall) {
      return res.status(404).json({
        success: false,
        error: '影厅不存在'
      });
    }
    
    res.json({
      success: true,
      data: hall
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取影厅详情失败'
    });
  }
};

export const createHall = (req: Request, res: Response) => {
  try {
    const hall = HallService.create(req.body);
    
    res.json({
      success: true,
      data: hall,
      message: '创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建影厅失败'
    });
  }
};

export const updateHall = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const hall = HallService.update(parseInt(id), req.body);
    
    if (!hall) {
      return res.status(404).json({
        success: false,
        error: '影厅不存在'
      });
    }
    
    res.json({
      success: true,
      data: hall,
      message: '更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新影厅失败'
    });
  }
};

export const deleteHall = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = HallService.delete(parseInt(id));
    
    if (!success) {
      return res.status(404).json({
        success: false,
        error: '影厅不存在'
      });
    }
    
    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除影厅失败'
    });
  }
};

export const getHallSeats = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const seats = HallService.getSeats(parseInt(id));
    
    res.json({
      success: true,
      data: seats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取座位布局失败'
    });
  }
};

export const updateHallSeats = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { seats } = req.body;
    const updatedSeats = HallService.updateSeats(parseInt(id), seats);
    
    res.json({
      success: true,
      data: updatedSeats,
      message: '座位布局更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新座位布局失败'
    });
  }
};

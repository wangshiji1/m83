import type { Request, Response } from 'express';
import { TicketService } from '../services/TicketService.js';

export const verifyTicket = (req: Request, res: Response) => {
  try {
    const { ticketNo } = req.body;
    const ticket = TicketService.verify(ticketNo);
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: '票据不存在'
      });
    }
    
    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '验票失败'
    });
  }
};

export const checkIn = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ticket = TicketService.checkIn(parseInt(id));
    
    res.json({
      success: true,
      data: ticket,
      message: '检票成功'
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || '检票失败'
    });
  }
};

export const getCheckInLog = (req: Request, res: Response) => {
  try {
    const { date } = req.query;
    const logs = TicketService.getCheckInLog(date as string);
    
    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取检票记录失败'
    });
  }
};

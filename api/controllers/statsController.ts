import type { Request, Response } from 'express';
import { StatsService } from '../services/StatsService.js';

export const getDashboard = (req: Request, res: Response) => {
  try {
    const data = StatsService.getDashboardData();
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取仪表盘数据失败'
    });
  }
};

export const getBoxOffice = (req: Request, res: Response) => {
  try {
    const { startDate, endDate, groupBy } = req.query;
    const data = StatsService.getBoxOffice({
      startDate: startDate as string,
      endDate: endDate as string,
      groupBy: groupBy as 'day' | 'movie' | 'hall'
    });
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取票房统计失败'
    });
  }
};

export const getMovieRank = (req: Request, res: Response) => {
  try {
    const { startDate, endDate, limit } = req.query;
    const data = StatsService.getMovieRank({
      startDate: startDate as string,
      endDate: endDate as string,
      limit: limit ? parseInt(limit as string) : undefined
    });
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取影片排行失败'
    });
  }
};

export const getHallUsage = (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = StatsService.getHallUsage({
      startDate: startDate as string,
      endDate: endDate as string
    });
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取影厅利用率失败'
    });
  }
};

export const exportReport = (req: Request, res: Response) => {
  try {
    const { startDate, endDate, type } = req.body;
    
    let data: any[] = [];
    
    switch (type) {
      case 'boxoffice':
        data = StatsService.getBoxOffice({ startDate, endDate, groupBy: 'day' });
        break;
      case 'movierank':
        data = StatsService.getMovieRank({ startDate, endDate });
        break;
      case 'hallusage':
        data = StatsService.getHallUsage({ startDate, endDate });
        break;
      default:
        data = StatsService.getBoxOffice({ startDate, endDate, groupBy: 'day' });
    }
    
    const csv = convertToCSV(data);
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="report_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send('\ufeff' + csv);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '导出报表失败'
    });
  }
};

function convertToCSV(data: any[]): string {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const val = row[header];
        return typeof val === 'string' && val.includes(',') 
          ? `"${val}"` 
          : val;
      }).join(',')
    )
  ];
  
  return csvRows.join('\n');
}

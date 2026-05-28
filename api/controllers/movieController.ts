import type { Request, Response } from 'express';
import { MovieService } from '../services/MovieService.js';
import type { MovieStatus } from '../../shared/types.js';

export const getAllMovies = (req: Request, res: Response) => {
  try {
    const { status, genre } = req.query;
    const movies = MovieService.getAll(status as MovieStatus, genre as string);
    
    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取影片列表失败'
    });
  }
};

export const getMovieById = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const movie = MovieService.getById(parseInt(id));
    
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: '影片不存在'
      });
    }
    
    res.json({
      success: true,
      data: movie
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取影片详情失败'
    });
  }
};

export const createMovie = (req: Request, res: Response) => {
  try {
    const movie = MovieService.create(req.body);
    
    res.json({
      success: true,
      data: movie,
      message: '创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建影片失败'
    });
  }
};

export const updateMovie = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const movie = MovieService.update(parseInt(id), req.body);
    
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: '影片不存在'
      });
    }
    
    res.json({
      success: true,
      data: movie,
      message: '更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新影片失败'
    });
  }
};

export const deleteMovie = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = MovieService.delete(parseInt(id));
    
    if (!success) {
      return res.status(404).json({
        success: false,
        error: '影片不存在'
      });
    }
    
    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除影片失败'
    });
  }
};

export const updateMovieStatus = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const movie = MovieService.updateStatus(parseInt(id), status);
    
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: '影片不存在'
      });
    }
    
    res.json({
      success: true,
      data: movie,
      message: '状态更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新状态失败'
    });
  }
};

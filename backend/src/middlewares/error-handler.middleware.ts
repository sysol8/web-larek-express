import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app.error';

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  return res.status(500).json({ message: 'Неизвестная ошибка сервера' });
}

export default errorHandler;

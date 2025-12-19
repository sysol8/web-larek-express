import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import { BadRequestError } from '../errors/bad-request.error';

export async function uploadFile(req: Request, res: Response, next: NextFunction) {
  try {
    const { file } = req;
    if (!file) return next(new BadRequestError('Файл не передан'));

    const fileName = `/images/${path.basename(file.filename)}`;
    return res.json({
      fileName,
      originalName: file.originalname,
    });
  } catch (e) {
    return next(e);
  }
}

export default uploadFile;

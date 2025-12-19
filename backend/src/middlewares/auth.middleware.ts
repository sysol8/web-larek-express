import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/unauthorized.error';
import { AUTH_ACCESS_TOKEN_SECRET } from '../app.config';

export type JwtPayload = { _id: string };

export type AuthRequest = Request & { userId?: string };

export function auth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) {
    return next(new UnauthorizedError('Запрос не содержит токена'));
  }

  try {
    const payload = jwt.verify(
      token,
      AUTH_ACCESS_TOKEN_SECRET,
    ) as JwtPayload;

    req.userId = payload._id;
    return next();
  } catch (error) {
    return next(new UnauthorizedError((error as Error).message));
  }
}

import type {
  Request, Response, NextFunction, CookieOptions,
} from 'express';
import { isValidObjectId } from 'mongoose';
import jwt from 'jsonwebtoken';
import ms from 'ms';
import bcrypt from 'bcrypt';

import { MongoServerError } from 'mongodb';
import { type JwtPayload } from 'jsonwebtoken';
import userModel from '../models/user.model';
import {
  AUTH_ACCESS_TOKEN_EXPIRY,
  AUTH_ACCESS_TOKEN_SECRET,
  AUTH_REFRESH_TOKEN_EXPIRY,
  AUTH_REFRESH_TOKEN_SECRET,
} from '../app.config';
import { BadRequestError } from '../errors/bad-request.error';
import { NotFoundError } from '../errors/not-found.error';
import { UnauthorizedError } from '../errors/unauthorized.error';
import { ConflictError } from '../errors/conflict.error';
import { type AuthRequest } from '../middlewares/auth.middleware';

const refreshCookie = {
  name: 'refreshToken',
  options: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: ms(AUTH_REFRESH_TOKEN_EXPIRY || '7d'),
    path: '/',
  } as CookieOptions,
};

function isEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function createTokens(userId: string) {
  const accessToken = jwt.sign(
    { _id: userId },
    AUTH_ACCESS_TOKEN_SECRET,
    { expiresIn: AUTH_ACCESS_TOKEN_EXPIRY },
  );
  const refreshToken = jwt.sign(
    { _id: userId },
    AUTH_REFRESH_TOKEN_SECRET,
    { expiresIn: AUTH_REFRESH_TOKEN_EXPIRY },
  );
  return { accessToken, refreshToken };
}

export async function getCurrentUser(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { userId } = req;
    if (!userId) return next(new UnauthorizedError());

    if (!isValidObjectId(userId)) return next(new BadRequestError('Некорректный id пользователя'));

    const user = await userModel.findById(userId).select('email name');
    if (!user) return next(new NotFoundError('Пользователь не найден'));

    return res.json({ user: { email: user.email, name: user.name }, success: true });
  } catch (error) {
    return next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new BadRequestError('Логин и пароль обязательны'));
  }

  const user = await userModel.findOne({ email }).select('+password email name +tokens');
  if (!user) return next(new UnauthorizedError('Неверный логин или пароль'));

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return next(new UnauthorizedError('Неверный логин или пароль'));

  const { accessToken, refreshToken } = createTokens(user._id.toString());

  user.tokens.push({ token: refreshToken });
  await user.save();

  res.cookie(refreshCookie.name, refreshToken, refreshCookie.options);

  return res.json({
    user: { email: user.email, name: user.name },
    success: true,
    accessToken,
  });
}

export async function register(req: Request, res: Response, next: NextFunction) {
  const { name, email, password } = req.body;

  if (!email || !password) {
    return next(new BadRequestError('Логин и пароль обязательны'));
  }
  if (!isEmail(email)) {
    return next(new BadRequestError('Некорректный email'));
  }
  if (typeof password !== 'string' || password.length < 6) {
    return next(new BadRequestError('Некорректный формат пароля'));
  }
  if (name && (name.length < 2 || name.length > 30)) {
    return next(new BadRequestError('Некорректный формат имени'));
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      email,
      password: hash,
      tokens: [],
    });

    const { accessToken, refreshToken } = createTokens(user._id.toString());

    user.tokens.push({ token: refreshToken });
    await user.save();

    res.cookie(refreshCookie.name, refreshToken, refreshCookie.options);

    return res.json({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (error: unknown) {
    if (
      (error instanceof MongoServerError && error.code === 11000)
      || (error instanceof Error && error.message.includes('E11000'))
    ) {
      return next(new ConflictError('Пользователь с таким email уже существует'));
    }

    if (error instanceof Error) return next(error);
    return next(new Error('Неизвестная ошибка'));
  }
}

export async function refreshAccessToken(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) return next(new UnauthorizedError());

    let payload: JwtPayload;
    try {
      payload = jwt.verify(refreshToken, AUTH_REFRESH_TOKEN_SECRET) as JwtPayload;
    } catch {
      return next(new UnauthorizedError());
    }

    if (!isValidObjectId(payload._id)) {
      return next(new BadRequestError('Некорректный userId'));
    }

    const user = await userModel.findById(payload._id).select('email name +tokens');
    if (!user) return next(new NotFoundError('Пользователь не найден'));

    const exists = user.tokens.some((token) => token.token === refreshToken);
    if (!exists) return next(new UnauthorizedError());

    const { accessToken, refreshToken: newRefresh } = createTokens(user._id.toString());
    user.tokens = user.tokens.filter((token) => token.token !== refreshToken);
    user.tokens.push({ token: newRefresh });
    await user.save();

    res.cookie(refreshCookie.name, newRefresh, refreshCookie.options);

    return res.json({
      user: {
        email: user.email,
        name: user.name,
      },
      success: true,
      accessToken,
    });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) return next(new UnauthorizedError());

    let payload: JwtPayload;
    try {
      payload = jwt.verify(refreshToken, AUTH_REFRESH_TOKEN_SECRET) as JwtPayload;
    } catch {
      return next(new UnauthorizedError());
    }

    if (!isValidObjectId(payload._id)) return next(new BadRequestError('Некорректный userId'));

    const user = await userModel.findById(payload._id).select('+tokens');
    if (!user) return next(new NotFoundError('Пользователь не найден'));

    user.tokens = user.tokens.filter((token) => token.token !== refreshToken);
    await user.save();

    res.cookie(refreshCookie.name, '', { ...refreshCookie.options, maxAge: 0 });

    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
}

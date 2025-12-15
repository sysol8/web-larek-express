import { Request, Response, NextFunction } from 'express';
import { MongoServerError } from 'mongodb';
import mongoose, { Error } from 'mongoose';
import productModel from '../models/product.model';
import { BadRequestError } from '../errors/bad-request.error';
import { ConflictError } from '../errors/conflict.error';

export async function getAll(_req: Request, res: Response, next: NextFunction) {
  try {
    const products = await productModel.find();
    return res.json(products);
  } catch (error: unknown) {
    if (error instanceof Error) return next(error);
    return next(new Error('Неизвестная ошибка'));
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      title, image, category, description, price,
    } = req.body;

    if (!title || typeof title !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }
    if (!image?.fileName || !image?.originalName) {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }
    if (!category || typeof category !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }

    const product = await productModel.create({
      title,
      image,
      category,
      description,
      price,
    });

    return res.status(201).json(product);
  } catch (error: unknown) {
    if (
      (error instanceof MongoServerError && error.code === 11000)
      || (error instanceof Error && error.message.includes('E11000'))
    ) {
      return next(new ConflictError('Продукт с таким названием уже существует'));
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }

    if (error instanceof Error) return next(error);
    return next(new Error('Неизвестная ошибка'));
  }
}

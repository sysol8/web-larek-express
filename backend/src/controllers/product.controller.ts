import type { Request, Response, NextFunction } from 'express';
import { MongoServerError } from 'mongodb';
import mongoose from 'mongoose';

import productModel from '../models/product.model';
import { BadRequestError } from '../errors/bad-request.error';
import { ConflictError } from '../errors/conflict.error';
import { NotFoundError } from '../errors/not-found.error';

import { moveTmpToImages, removeImageByPublicUrl } from '../utils/files';

type ImageDto = { fileName: string; originalName: string };

function isImageDto(x: unknown): x is ImageDto {
  return (
    typeof x === 'object'
    && x !== null
    && 'fileName' in x
    && 'originalName' in x
    && typeof (x as Record<string, unknown>).fileName === 'string'
    && typeof (x as Record<string, unknown>).originalName === 'string'
  );
}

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
    } = req.body as {
      title?: unknown;
      image?: unknown;
      category?: unknown;
      description?: unknown;
      price?: unknown;
    };

    if (!title || typeof title !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }
    if (!isImageDto(image)) {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }
    if (!category || typeof category !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }
    if (!(price === null || typeof price === 'number' || price === undefined)) {
      return next(new BadRequestError('Ошибка валидации данных при создании товара'));
    }

    await moveTmpToImages(image.fileName);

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

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return next(new BadRequestError('Некорректный productId'));
    }

    const {
      title, image, category, description, price,
    } = req.body as {
      title?: unknown;
      image?: unknown;
      category?: unknown;
      description?: unknown;
      price?: unknown;
    };

    if (title !== undefined && typeof title !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при обновлении товара'));
    }
    if (category !== undefined && typeof category !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при обновлении товара'));
    }
    if (description !== undefined && typeof description !== 'string') {
      return next(new BadRequestError('Ошибка валидации данных при обновлении товара'));
    }
    if (price !== undefined && !(price === null || typeof price === 'number')) {
      return next(new BadRequestError('Ошибка валидации данных при обновлении товара'));
    }
    if (image !== undefined && !isImageDto(image)) {
      return next(new BadRequestError('Ошибка валидации данных при обновлении товара'));
    }

    const product = await productModel.findById(productId);
    if (!product) return next(new NotFoundError('Товар не найден'));

    if (image) {
      await moveTmpToImages(image.fileName);

      const oldFileName = product.image?.fileName;
      product.image = image as any;

      if (oldFileName && oldFileName !== image.fileName) {
        await removeImageByPublicUrl(oldFileName);
      }
    }

    if (title !== undefined) product.title = title as any;
    if (category !== undefined) product.category = category as any;
    if (description !== undefined) product.description = description as any;
    if (price !== undefined) product.price = price as any;

    await product.save();
    return res.json(product);
  } catch (error: unknown) {
    if (
      (error instanceof MongoServerError && error.code === 11000)
      || (error instanceof Error && error.message.includes('E11000'))
    ) {
      return next(new ConflictError('Продукт с таким названием уже существует'));
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return next(new BadRequestError('Ошибка валидации данных при обновлении товара'));
    }

    if (error instanceof Error) return next(error);
    return next(new Error('Неизвестная ошибка'));
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return next(new BadRequestError('Некорректный productId'));
    }

    const deleted = await productModel.findByIdAndDelete(productId);
    if (!deleted) return next(new NotFoundError('Товар не найден'));

    return res.json(deleted);
  } catch (error: unknown) {
    if (error instanceof Error) return next(error);
    return next(new Error('Неизвестная ошибка'));
  }
}

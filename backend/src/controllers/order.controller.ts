import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { faker } from '@faker-js/faker';
import productModel from '../models/product.model';
import { BadRequestError } from '../errors/bad-request.error';

/*
type Payment = 'card' | 'online';

interface IOrder {
  payment: Payment;
  email: string;
  phone: string;
  address: string;
  total: number;
  items: string[];
} */

const isEmail = (value: unknown): value is string => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const {
      payment, email, phone, address, total, items,
    } = req.body;

    if (payment !== 'card' && payment !== 'online') {
      return next(new BadRequestError('Неверный способ оплаты'));
    }
    if (!isEmail(email)) {
      return next(new BadRequestError('Некорректный формат email'));
    }
    if (!phone || typeof phone !== 'string') {
      return next(new BadRequestError('Номер телефона обязателен'));
    }
    if (!address || typeof address !== 'string') {
      return next(new BadRequestError('Адрес обязателен'));
    }
    if (typeof total !== 'number' || Number.isNaN(total)) {
      return next(new BadRequestError('Сумма должна быть числом'));
    }
    if (!Array.isArray(items) || items.length === 0) {
      return next(new BadRequestError('Массив items не должен быть пустым'));
    }
    if (!items.every((id) => typeof id === 'string')) {
      return next(new BadRequestError('Массив items должен содержать строковые ID'));
    }
    if (!items.every((id) => Types.ObjectId.isValid(id))) {
      return next(new BadRequestError('Массив items содержит некорректные ObjectId'));
    }

    const uniqueIds = Array.from(new Set(items));
    const products = await productModel.find({ _id: { $in: uniqueIds } }, { price: 1 });

    if (products.length !== uniqueIds.length) {
      return next(new BadRequestError('Некоторые продукты не найдены'));
    }

    const notForSale = products.find((p) => p.price === null);
    if (notForSale) {
      return next(
        new BadRequestError(`Продукт ${String(notForSale._id)} не предназначен для продажи`),
      );
    }

    const priceById = new Map<string, number>(
      products.map((p) => [String(p._id), p.price as number] as const),
    );

    const sum = items.reduce((acc, id) => acc + (priceById.get(id) ?? 0), 0);
    if (sum !== total) {
      return next(new BadRequestError('Поле total не совпадает с суммой товаров в заказе'));
    }

    return res.status(201).json({
      id: faker.string.uuid(),
      total,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      return next(error);
    }
    return next(new Error('Неизвестная ошибка'));
  }
}

export default create;

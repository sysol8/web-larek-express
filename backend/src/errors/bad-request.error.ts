import { AppError } from './app.error';

export class BadRequestError extends AppError {
  constructor(message = 'Некорректные данные') {
    super(message, 400);
  }
}

export default BadRequestError;

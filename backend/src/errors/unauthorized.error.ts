import { AppError } from './app.error';

export class UnauthorizedError extends AppError {
  constructor(message = 'Необходима авторизация') {
    super(message, 401);
  }
}

export default UnauthorizedError;

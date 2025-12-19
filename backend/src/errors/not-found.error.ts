import { AppError } from './app.error';

export class NotFoundError extends AppError {
  constructor(message = 'Запрашиваемый ресурс не найден') {
    super(message, 404);
  }
}

export default NotFoundError;

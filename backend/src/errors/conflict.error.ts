import { AppError } from './app.error';

export class ConflictError extends AppError {
  constructor(message = 'Конфликт данных') {
    super(message, 409);
  }
}

export default ConflictError;

import express from 'express';
import path from 'path';
import mongoose from 'mongoose';
import { errors } from 'celebrate';
import cors from 'cors';
import productRouter from './routes/product.router';
import orderRouter from './routes/order.router';
import { DB_ADDRESS, PORT } from './app.config';
import { errorHandler } from './middlewares/error-handler.middleware';
import { requestLogger, errorLogger } from './middlewares/logger.middleware';
import uploadRouter from './routes/upload.router';
import authRouter from './routes/auth.router';

const app = express();

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect(DB_ADDRESS);

app.use(requestLogger);

app.use('/auth', authRouter);
app.use('/products', productRouter);
app.use('/orders', orderRouter);
app.use('/upload', uploadRouter);

app.use(errorLogger);

app.use(errors());

app.use(errorHandler);

app.use('/images', express.static(path.resolve(process.cwd(), 'uploads', 'images')));
app.use(express.static(path.join(__dirname, 'public')));
app.listen(PORT, () => {
  // console.log(`Server started on http://localhost:${PORT}`);
});

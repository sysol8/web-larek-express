import { Router } from 'express';
import * as orderController from '../controllers/order.controller';
import { validateCreateOrder } from '../validators/order.validation';

const orderRouter = Router();

orderRouter.post('/', validateCreateOrder, orderController.create);

export default orderRouter;

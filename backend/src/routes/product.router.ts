import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { validateCreateProduct } from '../validators/product.validation';

const productRouter = Router();

productRouter.get('/', productController.getAll);
productRouter.post('/', validateCreateProduct, productController.create);

export default productRouter;

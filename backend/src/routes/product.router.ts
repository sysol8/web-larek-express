import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { validateCreateProduct } from '../validators/product.validation';
import { auth } from '../middlewares/auth.middleware';

const productRouter = Router();

productRouter.get('/', productController.getAll);
productRouter.post('/', auth, validateCreateProduct, productController.create);
productRouter.patch('/:productId', auth, productController.update);
productRouter.delete('/:productId', auth, productController.remove);

export default productRouter;

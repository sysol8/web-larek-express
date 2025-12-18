import { Router } from 'express';
import fileMiddleware from '../middlewares/file.middleware';
import { uploadFile } from '../controllers/upload.controller';
import { auth } from '../middlewares/auth.middleware';

const uploadRouter = Router();

uploadRouter.post('/', auth, fileMiddleware.single('file'), uploadFile);

export default uploadRouter;

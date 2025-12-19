import { Router } from 'express';
import {
  login,
  register,
  refreshAccessToken,
  logout,
  getCurrentUser,
} from '../controllers/auth.controller';
import { auth } from '../middlewares/auth.middleware';
import { validateRegister } from '../validators/register.validation';

const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/register', validateRegister, register);
authRouter.get('/token', refreshAccessToken);
authRouter.get('/logout', auth, logout);
authRouter.get('/user', auth, getCurrentUser);

export default authRouter;

import { celebrate, Segments, Joi } from 'celebrate';

export const validateRegister = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).max(30).optional(),
  }),
});

export default validateRegister;

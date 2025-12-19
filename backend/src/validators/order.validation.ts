import { celebrate, Segments, Joi } from 'celebrate';

const objectId = Joi.string().hex().length(24);

export const validateCreateOrder = celebrate({
  [Segments.BODY]: Joi.object({
    payment: Joi.string().valid('card', 'online').required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    total: Joi.number().required(),
    items: Joi.array().items(objectId).min(1).required(),
  }),
});

export default validateCreateOrder;

import Joi from 'joi';

const contactTypeEnum = ['work', 'home', 'personal'];


export const createContactSchema = Joi.object({
  name: Joi.string().min(3).max(20).required(),
  phoneNumber: Joi.string().min(3).max(20).required(),
  email: Joi.string().min(3).max(20).email({ tlds: { allow: false } }).optional(),
  isFavourite: Joi.boolean().optional(),
  contactType: Joi.string().valid(...contactTypeEnum).required(),
});

export const listContactsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  perPage: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().valid('name', 'email', 'phoneNumber', 'createdAt', 'updatedAt').default('name'),
  sortOrder: Joi.string().valid('asc', 'desc').default('asc'),
  type: Joi.string().valid('work', 'home', 'personal'),
  isFavourite: Joi.boolean(),
});

export const updateContactSchema = Joi.object({
  name: Joi.string().min(3).max(20),
  phoneNumber: Joi.string().min(3).max(20),
  email: Joi.string().min(3).max(20).email({ tlds: { allow: false } }),
  isFavourite: Joi.boolean(),
  contactType: Joi.string().valid(...contactTypeEnum),
})
.min(1); 

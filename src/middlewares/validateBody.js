import createError from 'http-errors';

export const validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    const msg = error.details.map(d => d.message).join('; ');
    return next(createError(400, msg));
  }
  req.body = value;
  next();
};



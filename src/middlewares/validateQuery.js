import createError from 'http-errors';

export const validateQuery = (schema) => (req, _res, next) => {
  const { value, error } = schema.validate(req.query, {
    abortEarly: false,
    convert: true,
    stripUnknown: true,
  });
  if (error) {
    return next(createError(400, error.details.map(d => d.message).join('; ')));
  }
 
  req.validatedQuery = value; 
  next();
};

const AppError = require('../utils/AppError');

/**
 * validate({ body: zodSchema, query: zodSchema, params: zodSchema })
 * Replaces req.body / req.query / req.params with the parsed (cleaned, typed) data,
 * so unknown fields are stripped (e.g. a client sending role:"admin" to /register is ignored).
 */
exports.validate = (schemas) => (req, res, next) => {
  const errors = [];
  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (result.success) {
      req[key] = result.data;
    } else {
      result.error.issues.forEach((i) =>
        errors.push({ field: i.path.join('.') || key, message: i.message })
      );
    }
  }
  if (errors.length) {
    return next(new AppError(errors[0].message, 400, errors));
  }
  next();
};

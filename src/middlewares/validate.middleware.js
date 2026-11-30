export const validate = (schema, source = 'body') => (request, response, next) => {
  const result = schema.safeParse(request[source]);

  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join(' ');
    const error = new Error(message);
    error.status = 400;
    next(error);
    return;
  }

  // Express 5 exposes req.query through a read-only getter. Store the
  // normalized query separately instead of trying to replace request.query.
  if (source === 'query') {
    request.validatedQuery = result.data;
  } else {
    request[source] = result.data;
  }
  next();
};

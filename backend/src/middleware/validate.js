/**
 * Input Validation Middleware
 * Validates req.body, req.params, or req.query against a Joi schema.
 * Rejects requests with clear error messages before they reach controllers.
 */

/**
 * Validate request data against a Joi schema
 * @param {import('joi').Schema} schema - Joi schema to validate against
 * @param {'body'|'params'|'query'} source - Where to find the data
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const data = req[source];

    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,      // Remove unknown fields (security)
      convert: true,           // Type coercion
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: 'Error de validación',
        errors: messages,
      });
    }

    // Replace with sanitized values
    req[source] = value;
    next();
  };
}

module.exports = { validate };

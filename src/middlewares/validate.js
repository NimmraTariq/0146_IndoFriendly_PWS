'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Factory middleware that executes a validator function against req.
 * The validator must return a plain object mapping field names to error messages.
 */
function validate(validatorFn) {
  return (req, res, next) => {
    const errors = validatorFn(req);
    if (errors && Object.keys(errors).length > 0) {
      return next(new ApiError(422, 'Validation failed', errors));
    }
    return next();
  };
}

module.exports = validate;

'use strict';

function sendSuccess(res, status, message, data = null) {
  return res.status(status).json({
    success: true,
    message,
    data,
    errors: null,
  });
}

function sendError(res, status, message, errors = null) {
  return res.status(status).json({
    success: false,
    message,
    data: null,
    errors: errors && Object.keys(errors).length > 0 ? errors : null,
  });
}

module.exports = {
  sendSuccess,
  sendError,
};

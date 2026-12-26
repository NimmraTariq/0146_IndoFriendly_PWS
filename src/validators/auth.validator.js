'use strict';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_HAS_LETTER = /[A-Za-z]/;
const PASSWORD_HAS_DIGIT = /\d/;

function ensureBodyObject(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function validateRegister(req) {
  const body = ensureBodyObject(req);
  const errors = {};

  // FR-001 & FR-007: reject any attempt to set a role during public registration
  if (Object.prototype.hasOwnProperty.call(body, 'role') && body.role !== undefined) {
    errors.role = 'Role cannot be set during registration';
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters';
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || email.length > 191 || !EMAIL_REGEX.test(email)) {
    errors.email = 'A valid email address is required (max 191 characters)';
  }

  const homeCountry = typeof body.home_country === 'string' ? body.home_country.trim() : '';
  if (homeCountry.length < 2 || homeCountry.length > 80) {
    errors.home_country = 'Home country must be between 2 and 80 characters';
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (
    password.length < 8 ||
    !PASSWORD_HAS_LETTER.test(password) ||
    !PASSWORD_HAS_DIGIT.test(password)
  ) {
    errors.password = 'Password must be at least 8 characters with at least one letter and one digit';
  }

  return errors;
}

function validateLogin(req) {
  const body = ensureBodyObject(req);
  const errors = {};

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'A valid email address is required';
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    errors.password = 'Password is required';
  }

  return errors;
}

function validateRefresh(req) {
  const body = ensureBodyObject(req);
  const errors = {};

  const refreshToken = typeof body.refreshToken === 'string' ? body.refreshToken.trim() : '';
  if (!refreshToken) {
    errors.refreshToken = 'refreshToken is required';
  }

  return errors;
}

function validateLogout(req) {
  const body = ensureBodyObject(req);
  const errors = {};

  const refreshToken = typeof body.refreshToken === 'string' ? body.refreshToken.trim() : '';
  if (!refreshToken) {
    errors.refreshToken = 'refreshToken is required';
  }

  return errors;
}

module.exports = {
  validateRegister,
  validateLogin,
  validateRefresh,
  validateLogout,
};

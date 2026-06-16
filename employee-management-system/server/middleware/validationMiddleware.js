const { body, validationResult } = require('express-validator');

// Error check resolver middleware
const checkValidationResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Please include a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').optional().isIn(['admin', 'employee']).withMessage('Invalid role configuration'),
  checkValidationResult
];

const validateLogin = [
  body('email').trim().isEmail().withMessage('Please include a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  checkValidationResult
];

const validateEmployee = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Please include a valid email'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('salary').isFloat({ min: 0.01 }).withMessage('Salary must be a positive number'),
  body('joiningDate').trim().notEmpty().withMessage('Joining date is required')
    .isISO8601().withMessage('Joining date must be a valid ISO 8601 date format'),
  checkValidationResult
];

module.exports = {
  validateRegister,
  validateLogin,
  validateEmployee
};

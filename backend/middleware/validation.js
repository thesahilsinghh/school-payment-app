const { body, validationResult } = require('express-validator');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

// User registration validation
const validateUserRegistration = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
    handleValidationErrors
];

// User login validation
const validateUserLogin = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
    handleValidationErrors
];

// Payment creation validation
const validatePaymentCreation = [
    body('student_info.name')
        .trim()
        .notEmpty()
        .withMessage('Student name is required'),
    body('student_info.id')
        .trim()
        .notEmpty()
        .withMessage('Student ID is required'),
    body('student_info.email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid student email'),
    body('order_amount')
        .isNumeric()
        .isFloat({ min: 1 })
        .withMessage('Order amount must be a positive number'),
    body('gateway_name')
        .trim()
        .notEmpty()
        .withMessage('Gateway name is required'),
    handleValidationErrors
];

// Webhook validation
const validateWebhook = [
    body('order_info.order_id')
        .notEmpty()
        .withMessage('Order ID is required'),
    body('order_info.order_amount')
        .isNumeric()
        .withMessage('Order amount must be a number'),
    body('order_info.transaction_amount')
        .isNumeric()
        .withMessage('Transaction amount must be a number'),
    body('order_info.status')
        .notEmpty()
        .withMessage('Status is required'),
    handleValidationErrors
];

module.exports = {
    handleValidationErrors,
    validateUserRegistration,
    validateUserLogin,
    validatePaymentCreation,
    validateWebhook
};

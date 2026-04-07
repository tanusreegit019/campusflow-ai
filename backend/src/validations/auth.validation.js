const Joi = require('joi');
const { ROLES } = require('../constants/roles');

const registerSchema = Joi.object({
    name: Joi.string().trim().required().messages({
        'string.empty': 'Name is required'
    }),
    email: Joi.string().email().lowercase().trim().pattern(/.+@gmail\.com$/).required().messages({
        'string.email': 'Please provide a valid email',
        'string.empty': 'Email is required',
        'string.pattern.base': 'Email must be a valid Gmail address (@gmail.com)'
    }),
    password: Joi.string().min(6).required().messages({
        'string.min': 'Password must be at least 6 characters long',
        'string.empty': 'Password is required'
    })
});

const loginSchema = Joi.object({
    email: Joi.string().email().required().messages({
        'string.empty': 'Email is required',
        'string.email': 'Please provide a valid email'
    }),
    password: Joi.string().required().messages({
        'string.empty': 'Password is required'
    })
});

module.exports = {
    registerSchema,
    loginSchema
};

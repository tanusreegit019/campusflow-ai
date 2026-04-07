const Joi = require('joi');

const updateUserSchema = Joi.object({
    name: Joi.string().trim().optional(),
    branch: Joi.string().trim().optional(),
    university: Joi.string().trim().optional()
});

module.exports = {
    updateUserSchema
};

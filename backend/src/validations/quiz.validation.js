const Joi = require('joi');

const createQuizSchema = Joi.object({
    title: Joi.string().trim().required().messages({
        'string.empty': 'Quiz title is required'
    }),
    description: Joi.string().trim().optional(),
    isActive: Joi.boolean().optional()
});

const addQuestionSchema = Joi.object({
    content: Joi.string().required().messages({
        'string.empty': 'Question content is required'
    }),
    options: Joi.array().items(
        Joi.object({
            text: Joi.string().required(),
            isCorrect: Joi.boolean().required()
        })
    ).min(2).required().messages({
        'array.min': 'A question must have at least 2 options'
    }),
    explanation: Joi.string().optional(),
    difficulty: Joi.string().valid('easy', 'medium', 'hard').optional()
});

const submitAttemptSchema = Joi.object({
    answers: Joi.array().items(
        Joi.object({
            questionId: Joi.string().required(),
            selectedOptionId: Joi.string().required() // The ID of the option selected
        })
    ).required()
});

const generateQuizSchema = Joi.object({
    topic: Joi.string().trim().required().messages({
        'string.empty': 'Topic is required to generate quiz'
    }),
    numQuestions: Joi.number().integer().min(1).max(20).optional().default(5)
});

module.exports = {
    createQuizSchema,
    addQuestionSchema,
    submitAttemptSchema,
    generateQuizSchema
};

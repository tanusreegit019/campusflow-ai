const { ApiError } = require("../utils/apiError");

const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false });

        if (error) {
            const errorMessage = error.details.map((details) => details.message).join(", ");
            return next(new ApiError(400, "Validation Error", error.details));
        }

        next();
    };
};

module.exports = { validateRequest };

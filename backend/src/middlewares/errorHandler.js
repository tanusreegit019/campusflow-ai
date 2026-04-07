const { ApiError } = require("../utils/apiError");
const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let errors = err.errors || [];

    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = `Duplicate ${Object.keys(err.keyValue)} Entered`;
        statusCode = 400;
        errors = [message];
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors).map((val) => val.message);
        statusCode = 400;
        errors = message;
    }

    // JWT Error
    if (err.name === "JsonWebTokenError") {
        const message = "Json Web Token is invalid, Try again";
        statusCode = 401;
        errors = [message];
    }

    // JWT Expire Error
    if (err.name === "TokenExpiredError") {
        const message = "Json Web Token is expired, Try again";
        statusCode = 401;
        errors = [message];
    }

    if (statusCode === 500) {
        logger.error(`[Global Error] - ${err.message}`, { stack: err.stack, body: req.body, query: req.query, path: req.path });
    }

    res.status(statusCode).json({
        success: false,
        message: message,
        errors: errors,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
};

module.exports = { errorHandler };

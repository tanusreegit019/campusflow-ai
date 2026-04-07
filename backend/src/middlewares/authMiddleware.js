const jwt = require("jsonwebtoken");
const { ApiError } = require("../utils/apiError");
const { asyncHandler } = require("../utils/asyncHandler");
const User = require("../models/User");

const authenticate = asyncHandler(async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        throw new ApiError(401, "Not authorized to access this route");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role === "Admin") {
            req.user = {
                id: decoded.id,
                name: "Administrator",
                email: "admin@gmail.com",
                role: decoded.role
            };
        } else {
            req.user = await User.findById(decoded.id).select("-password");
            if (!req.user) {
                throw new ApiError(401, "The user belonging to this token does no longer exist.");
            }
        }

        next();
    } catch (error) {
        throw new ApiError(401, "Not authorized to access this route");
    }
});

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(
                new ApiError(403, `User role ${req.user.role} is not authorized to access this route.`)
            );
        }
        next();
    };
};

module.exports = { authenticate, authorize };

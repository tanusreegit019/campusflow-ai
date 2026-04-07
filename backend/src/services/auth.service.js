const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/**
 * Hash a password
 */
const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

/**
 * Compare password
 */
const comparePassword = async (enteredPassword, userPassword) => {
    return await bcrypt.compare(enteredPassword, userPassword);
};

/**
 * Generate JWT Token
 */
const generateToken = (id, role) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }

    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );
};

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
};
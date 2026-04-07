require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const { errorHandler } = require("./src/middlewares/errorHandler");
const { apiLimiter } = require("./src/middlewares/rateLimiter");
const logger = require("./src/utils/logger");
const routes = require("./src/routes");
const path = require("path");

const app = express();

// Connect to MongoDB
connectDB();

// Security headers
app.use(helmet());

// CORS configuration for frontend
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
app.use(apiLimiter);

// Serve static uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API Routes
app.use("/api", routes);

// Handle unknown routes
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Not Found - ${req.originalUrl}`,
    });
});

// Global Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    logger.info(
        `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
    );
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
    logger.error(`Error: ${err.message}`);
    server.close(() => process.exit(1));
});

module.exports = server;
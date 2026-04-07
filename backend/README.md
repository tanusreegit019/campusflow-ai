# Campus Flow - Study Management System Backend

This is the fully-functional Node.js, Express, and MongoDB backend for the Campus Flow Study Management System. It provides complete APIs for user authentication, role-based authorization, quizzes, coding challenges, timetables, notes, and dashboard analytics.

## Features

- **Authentication & Authorization**: JWT and bcrypt based secure authentication with Student and Admin roles.
- **RESTful APIs**: Complete CRUD functionality for Quizzes, Notes, and Timetables.
- **AI Integration**: AI-powered quiz question generation using the Groq API (Llama3).
- **File Uploads**: Secure file uploads for Notes and Timetables using Multer.
- **Security**: Hardened Express instance with Helmet, CORS, and Rate Limiting.
- **Validation**: Strict request payload validation using Joi.
- **Error Handling**: Standardized global error handling delivering consistent JSON responses.
- **Logging**: Production-grade logging using Winston.

## Project Structure

\`\`\`text
backend/
├── src/
│   ├── config/          # Configurations (Database, Multer)
│   ├── constants/       # Role definitions and other constants
│   ├── controllers/     # Request handlers matching routes
│   ├── middlewares/     # Auth, Validation, Rate Limiter, Error Handler
│   ├── models/          # Mongoose Schemas (User, Quiz, File, etc.)
│   ├── routes/          # Express Routers aggregating endpoints
│   ├── services/        # Reusable business logic (Auth logic, AI logic)
│   ├── utils/           # Utilities (ApiResponse, ApiError, logger, asyncHandler)
│   └── validations/     # Joi validation schemas
├── uploads/             # Directory where uploaded files are saved locally
├── server.js            # Main Express application entry point
└── package.json         # Project dependencies and npm scripts
\`\`\`

## Quick Start Guide

### 1. Requirements

- Node.js (v18+ recommended)
- MongoDB running locally (default: \`mongodb://localhost:27017\`) or Atlas connection string.

### 2. Environment Variables

Create a \`.env\` file in the \`backend/\` root directory based on the \`.env.example\` provided:

\`\`\`env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/campusflow
JWT_SECRET=your_super_secure_secret_key_change_in_production
GROQ_API_KEY=your_groq_api_key_here
\`\`\`

### 3. Installation

Run the following command in the \`backend\` directory:

\`\`\`bash
npm install
\`\`\`

### 4. Running the Server

**Development Mode (auto-reloads using nodemon):**
\`\`\`bash
npm run dev
\`\`\`

**Production Mode:**
\`\`\`bash
npm start
\`\`\`

You should see logs indicating:
\`\`\`
MongoDB Connected 🚀
Server running in development mode on port 5000
\`\`\`

## API Overview

All routes are prefixed with \`/api\`.

- **Auth**: \`/api/auth/register\`, \`/api/auth/login\`, \`/api/auth/profile\`
- **Quizzes**: \`/api/quizzes\` (CRUD & AI Generate base URL)
- **Quiz Attempts**: \`/api/attempts/:id\`
- **Coding Quizzes**: \`/api/coding-quizzes\`
- **Timetables**: \`/api/timetables\`
- **Notes**: \`/api/notes\`
- **Dashboard Analytics**: \`/api/dashboard\`

---
*Generated based on the existing React Frontend Architecture.*

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const path = require('path');

const authRouter = require('./routes/authRoutes'); 
const taskRouter = require('./routes/taskRoutes'); 
const globalErrorHandler = require('./middleware/errorHandler');

const app = express();

// 1. Core Security & Request Parsing Middlewares
app.use(helmet({ contentSecurityPolicy: false })); // Allowed for rendering front-end UI cleanly via external CDN script injections
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// 2. Express v5 Compatibility Patch for Sanitization
app.use((req, res, next) => {
  Object.defineProperty(req, 'query', {
    value: req.query,
    writable: true,
    configurable: true,
    enumerable: true,
  });
  next();
});

// 3. Security Data Sanitization against NoSQL Query Injections
app.use(mongoSanitize());

// 4. Static Frontend Assets Server Hosting
app.use(express.static(path.join(__dirname, '../public')));

// 5. Versioned REST API Entry Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/tasks', taskRouter);

// 6. Strict Express Fallback Handler for Undefined Routes
app.use((req, res, next) => {
  const error = new Error(`Can't find ${req.originalUrl} on this server!`);
  error.statusCode = 404;
  next(error);
});

// 7. Intercepting Global Error Middleware Hook
app.use(globalErrorHandler);

module.exports = app;
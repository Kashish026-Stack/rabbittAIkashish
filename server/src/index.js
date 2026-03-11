require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const uploadRouter = require('./routes/upload');
const { errorHandler } = require('./middleware/errorHandler');
const { validateEnv } = require('./utils/validateEnv');

// ── Validate environment on startup ─────────────────────────────
validateEnv();

const app = express();
const PORT = process.env.PORT || 4000;

// ── Request Logging ─────────────────────────────────────────────
app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

// ── Security Middleware ─────────────────────────────────────────
app.use(helmet());

// CORS — supports a single origin or comma-separated list via CORS_ORIGIN env var.
// In production behind nginx, set CORS_ORIGIN to your domain (e.g. https://yourdomain.com).
// Falls back to '*' only for local dev convenience.
const rawOrigin = process.env.CORS_ORIGIN || '*';
const corsOrigins = rawOrigin === '*'
  ? '*'
  : rawOrigin.split(',').map((o) => o.trim());

app.use(cors({
  origin: corsOrigins,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
  credentials: corsOrigins !== '*',
}));

// Rate limiter: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});
app.use(limiter);

// Body parser (for JSON — file uploads use multer)
app.use(express.json({ limit: '1mb' }));

// ── Swagger Docs ────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'RabbitAI — Sales Report API',
}));

// ── Routes ──────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
  });
});

app.use('/api', uploadRouter);

// ── Global Error Handler ────────────────────────────────────────
app.use(errorHandler);

// ── Start ───────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  console.log(`\n🐇 RabbitAI server running on http://localhost:${PORT}`);
  console.log(`📄 Swagger docs at http://localhost:${PORT}/api-docs\n`);
});

// ── Graceful Shutdown ───────────────────────────────────────────
function gracefulShutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
  
  // Force close after 10 seconds if connections are hanging
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('uncaughtException', (err) => {
  console.error('\n💥 Uncaught Exception:', err);
  process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('\n💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

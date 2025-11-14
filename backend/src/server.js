import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import { connectDatabase } from './config/database.js';
import { initRedis, closeRedis } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import screenshotService from './services/screenshotService.js';

// Import routes
import apiRoutes from './routes/api.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import billingRoutes from './routes/billing.js';
import adminRoutes from './routes/admin.js';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy (for Railway, Heroku, etc.)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsers
// Special handling for Stripe webhook (needs raw body)
app.use('/api/v1/billing/webhook', express.raw({ type: 'application/json' }));

// JSON parser for all other routes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check browser health
    const browserHealth = await screenshotService.healthCheck();

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      browser: browserHealth.status
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: error.message
    });
  }
});

// API routes
app.use('/api/v1', apiRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/billing', billingRoutes);
app.use('/api/v1/admin', adminRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'ScreenCapture API',
    version: '1.0.0',
    description: 'Screenshot API micro-SaaS',
    documentation: `${process.env.FRONTEND_URL}/docs`,
    endpoints: {
      screenshot: '/api/v1/screenshot',
      auth: '/api/v1/auth',
      user: '/api/v1/user',
      billing: '/api/v1/billing',
      admin: '/api/v1/admin',
      health: '/health'
    }
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown handler
const gracefulShutdown = async () => {
  console.log('\n⚠ Shutting down gracefully...');

  // Close server
  server.close(async () => {
    console.log('✓ HTTP server closed');

    // Close browser
    await screenshotService.closeBrowser();

    // Close Redis
    await closeRedis();

    console.log('✓ All connections closed');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('✗ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Initialize and start server
let server;

const startServer = async () => {
  try {
    console.log('🚀 Starting ScreenCapture API...\n');

    // Connect to database
    await connectDatabase();

    // Initialize Redis (optional)
    await initRedis();

    // Initialize browser
    await screenshotService.initBrowser();

    // Start HTTP server
    server = app.listen(PORT, () => {
      console.log('\n✓ Server Configuration:');
      console.log(`  - Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  - Port: ${PORT}`);
      console.log(`  - API URL: ${process.env.API_URL || `http://localhost:${PORT}`}`);
      console.log(`  - Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
      console.log('\n✓ Server is ready to accept requests!\n');
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;

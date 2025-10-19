const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const chatRoutes = require('./routes/chat.route');
const musicDataService = require('./services/musicdata.service');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Routes
app.use('/api', chatRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Music Chatbot API',
    version: '1.0.0',
    endpoints: {
      chat: 'POST /api/chat',
      health: 'GET /api/health',
      popular_music: 'GET /api/music/popular',
      search_music: 'GET /api/music/search',
      clear_cache: 'DELETE /api/cache'
    },
    documentation: {
      chat: {
        method: 'POST',
        path: '/api/chat',
        body: {
          message: 'Your music question or request',
          use_cache: 'true/false (optional, default: true)'
        }
      },
      search: {
        method: 'GET',
        path: '/api/music/search',
        params: {
          query: 'Search term',
          limit: 'Number of results (optional, default: 5)'
        }
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.stack}`);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The endpoint ${req.method} ${req.originalUrl} does not exist`,
    available_endpoints: [
      'GET /',
      'POST /api/chat',
      'GET /api/health',
      'GET /api/music/popular',
      'GET /api/music/search',
      'DELETE /api/cache'
    ]
  });
});

// Initialize and start server
async function startServer() {
  try {
    console.log('[STARTUP] Starting Music Chatbot API...');
    
    // Load music data on startup
    console.log('[STARTUP] Loading music data...');
    await musicDataService.loadMusicData();
    console.log('[STARTUP] Music data loaded successfully');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`[STARTUP] Server running on http://localhost:${PORT}`);
      console.log(`[STARTUP] Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('[STARTUP] API Documentation available at: http://localhost:' + PORT);
      console.log('[STARTUP] Health check: http://localhost:' + PORT + '/api/health');
    });
    
  } catch (error) {
    console.error('[STARTUP] Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[SHUTDOWN] SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('[SHUTDOWN] SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/env');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const emailRoutes = require('./routes/emailRoutes');
const aiRoutes = require('./routes/aiRoutes');
const activityRoutes = require('./routes/activityRoutes');

const app = express();

// Connect to Database (with MongoMemoryServer auto fallback)
connectDB();

// Security and middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors({
  origin: [config.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Intelligent Email Assistant API',
    version: '1.0.0',
    features: {
      googleOAuth: config.isGoogleConfigured(),
      geminiAI: config.isGeminiConfigured(),
      inMemoryDbFallback: !config.MONGODB_URI
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/activity', activityRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'NotFound',
    message: `Endpoint ${req.method} ${req.url} not found on server.`
  });
});

// Global Error Handler
app.use(errorHandler);

const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`
🚀 ===================================================
   Intelligent Email Assistant Backend Running!
   🌐 Port: http://localhost:${PORT}
   📡 Client Origin: ${config.CLIENT_URL}
   🔑 Google OAuth: ${config.isGoogleConfigured() ? 'Configured ✅' : 'Demo / Standby 🟡'}
   🤖 Gemini AI:    ${config.isGeminiConfigured() ? 'Configured ✅' : 'Demo Fallback 🟡'}
===================================================
  `);
});

module.exports = app;

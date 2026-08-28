const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const config = {
  PORT: process.env.PORT || 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || 'intelligent_email_assistant_jwt_default_secret_key_32',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  ENCRYPTION_SECRET: process.env.ENCRYPTION_SECRET || 'intelligent_email_assistant_encryption_key_32_bytes_len',
  isGoogleConfigured() {
    return Boolean(this.GOOGLE_CLIENT_ID && this.GOOGLE_CLIENT_SECRET);
  },
  isGeminiConfigured() {
    return Boolean(this.GEMINI_API_KEY);
  }
};

module.exports = config;

const mongoose = require('mongoose');
const crypto = require('crypto');
const config = require('../config/env');

const ALGORITHM = 'aes-256-cbc';
const SECRET_KEY = crypto.createHash('sha256').update(String(config.ENCRYPTION_SECRET)).digest();

function encrypt(text) {
  if (!text) return text;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

function decrypt(text) {
  if (!text || !text.includes(':')) return text;
  try {
    const [ivHex, encryptedText] = text.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('Decryption error:', err.message);
    return text;
  }
}

const gmailConnectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    googleId: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    accessToken: {
      type: String,
      set: encrypt,
      get: decrypt
    },
    refreshToken: {
      type: String,
      set: encrypt,
      get: decrypt
    },
    expiryDate: {
      type: Date
    },
    scopes: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

// Method to safely return public connection status (without raw tokens)
gmailConnectionSchema.methods.toSafeObject = function () {
  return {
    _id: this._id,
    userId: this.userId,
    email: this.email,
    expiryDate: this.expiryDate,
    scopes: this.scopes,
    isConnected: true,
    updatedAt: this.updatedAt
  };
};

module.exports = mongoose.model('GmailConnection', gmailConnectionSchema);

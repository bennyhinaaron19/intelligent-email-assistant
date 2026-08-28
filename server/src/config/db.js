const mongoose = require('mongoose');
const dns = require('dns');
const config = require('./env');

// Set reliable DNS servers to resolve MongoDB Atlas SRV records smoothly on Windows
if (config.MONGODB_URI && config.MONGODB_URI.startsWith('mongodb+srv://')) {
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
  } catch (e) {
    // ignore if restricted
  }
}

let memoryServer = null;

const connectDB = async () => {
  try {
    let uri = config.MONGODB_URI;

    if (!uri) {
      console.log('ℹ️  No MONGODB_URI provided in .env. Initializing local in-memory MongoDB server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.log('✅ In-memory MongoDB server started successfully at:', uri);
    }

    await mongoose.connect(uri, {
      autoIndex: true,
    });

    console.log(`✅ MongoDB Connected successfully to: ${mongoose.connection.host || 'local-memory'}`);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    // If external connection failed, try fallback
    if (!memoryServer && !config.MONGODB_URI.includes('127.0.0.1')) {
      try {
        console.log('🔄 Attempting fallback to in-memory MongoDB server...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
        const fallbackUri = memoryServer.getUri();
        await mongoose.connect(fallbackUri);
        console.log('✅ Fallback in-memory MongoDB connected successfully at:', fallbackUri);
        return;
      } catch (fallbackError) {
        console.error('❌ Fallback MongoDB failed:', fallbackError.message);
      }
    }
    process.exit(1);
  }
};

module.exports = connectDB;

const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/visitor_pass_db';
  
  try {
    // First try connecting to specified MongoDB URI with a short timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[MongoDB] Connected to database: ${mongoose.connection.name} at ${mongoose.connection.host}`);
    return;
  } catch (err) {
    console.warn(`[MongoDB] Could not connect to ${uri}. Falling back to embedded MongoMemoryServer for instant zero-config setup...`);
  }

  // Graceful fallback to mongodb-memory-server
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create({
      instance: {
        port: 27018,
        ip: '127.0.0.1',
        dbName: 'visitor_pass_db',
      }
    });
    const memoryUri = mongodInstance.getUri();
    await mongoose.connect(memoryUri);
    console.log(`[MongoDB] Embedded in-memory MongoDB started successfully at ${memoryUri}`);
  } catch (memoryErr) {
    console.warn('[MongoDB] Port 27018 unavailable, trying dynamic port fallback...', memoryErr.message);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create({
        instance: {
          dbName: 'visitor_pass_db',
        }
      });
      const memoryUri = mongodInstance.getUri();
      await mongoose.connect(memoryUri);
      console.log(`[MongoDB] Embedded in-memory MongoDB started at dynamic URI: ${memoryUri}`);
    } catch (dynamicErr) {
      console.error('[MongoDB] Fatal: Failed to initialize in-memory database:', dynamicErr);
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };

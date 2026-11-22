import mongoose from 'mongoose';

let isDbConnected = false;

export const connectDB = async (customUri) => {
  const uri = customUri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sisodiya_farm_roses';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
    });
    isDbConnected = true;
    console.log(`🌿 MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    isDbConnected = false;
    console.warn(`⚠️ MongoDB Connection Notice: Could not connect to MongoDB at "${uri}".`);
    console.warn(`👉 Details: ${error.message}`);
    console.warn(`💡 Note: Ensure MongoDB is running locally (mongod) or provide a remote Atlas MONGO_URI in server/.env.`);
    return null;
  }
};

export const isDBReady = () => isDbConnected;

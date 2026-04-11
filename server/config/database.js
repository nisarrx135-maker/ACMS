import mongoose from 'mongoose';

const connectDB = async () => {
  const primaryUri = process.env.MONGODB_URI;
  const fallbackUri = process.env.MONGODB_URI_FALLBACK;

  console.log('Environment:', {
    NODE_ENV: process.env.NODE_ENV,
    MONGODB_URI_exists: !!primaryUri,
    MONGODB_URI_preview: primaryUri ? primaryUri.substring(0, 50) + '...' : 'NOT SET'
  });

  const connect = async (uri, label) => {
    const conn = await mongoose.connect(uri, {
      family: 4,
      serverSelectionTimeoutMS: 30000,
    });
    console.log(`MongoDB Connected (${label}): ${conn.connection.host}`);
    return conn;
  };

  try {
    return await connect(primaryUri, 'Atlas');
  } catch (primaryError) {
    console.error(`Atlas connection failed: ${primaryError.message}`);

    // In development, fallback to local MongoDB
    if (process.env.NODE_ENV !== 'production' && fallbackUri) {
      try {
        return await connect(fallbackUri, 'Local');
      } catch (fallbackError) {
        console.error(`Local MongoDB connection failed: ${fallbackError.message}`);
      }
    }

    console.error('Database connection unavailable. Exiting.');
    process.exit(1);
  }
};

export default connectDB;

// MongoDB connection using Mongoose.
//
// Set MONGODB_URI before `npm start` to point at your MongoDB instance,
// e.g. (in PowerShell):
//   $env:MONGODB_URI = "mongodb://localhost:27017/react_project"
// If not set, defaults to a local MongoDB instance.

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/react_project';

let connectionPromise = null;

export function connectDB() {
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(MONGODB_URI)
      .then(() => {
        console.log('Connected to MongoDB:', MONGODB_URI);
        return mongoose.connection;
      })
      .catch((error) => {
        console.log('MongoDB connection error:', error.message);
        throw error;
      });
  }
  return connectionPromise;
}

export default mongoose;

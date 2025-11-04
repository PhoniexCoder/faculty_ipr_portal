import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URL;
const options = {
  // Remove deprecated options - they're no longer needed in MongoDB Driver 4.0+
};

let client;
let clientPromise;

if (!process.env.MONGO_URL) {
  throw new Error('Please add your Mongo URI to .env');
}

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable to preserve the connection
  // across hot reloads
  let globalWithMongo = global;

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, options);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  // In production mode, create a new client
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;

// Export the connectToDatabase function
export async function connectToDatabase() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.DB_NAME || 'ipr');
    return { client, db };
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw new Error('Failed to connect to database');
  }
}

// Alias for compatibility (if code uses getDatabase)
export const getDatabase = connectToDatabase;

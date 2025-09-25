import mongoose from 'mongoose';

export async function connectToDatabase(mongoUri) {
  if (mongoose.connection.readyState === 1) return;
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, {
    autoIndex: true
  });
  console.log('MongoDB connected');
}



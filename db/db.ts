import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log(`Database connected successfully at ${process.env.MONGODB_URI}`);
  } catch (err) {
    console.log('Error in database connection', err);
  }
}

export { connectDB };
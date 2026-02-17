import dotenv from 'dotenv';
dotenv.config();
import cookieParser from 'cookie-parser'
import express from 'express'
import cors from 'cors'
import { connectDB } from './db/db.ts';
import candidateRoute from './routes/index.route.ts'

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

const allowedOrigins = [
  'https://pgc.10xta.us',
  'https://10xta.us',
  'https://www.10xta.us',
  'https://candidate-client-one.vercel.app',
  'http://localhost:3000',
  'http://localhost:5000',
  'http://localhost:5001',
  'http://localhost:5173',
  'http://localhost:8081',
];

const corsOptions = {
  origin(origin: any, callback: any) {
    if (!origin) return callback(null, true);
    callback(null, allowedOrigins.includes(origin));
  },
  credentials: true,
};

app.use(cors(corsOptions))

connectDB();

app.use('/api/v1', candidateRoute)

export { app }
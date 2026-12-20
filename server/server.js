import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import applicationRoutes from './routes/applicationRoutes.js';
import { connectDatabase } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',').map(value => value.trim()) || 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' } }));
app.use('/api/applications', applicationRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
try { await connectDatabase(); }
catch (error) { console.error(`MongoDB connection failed: ${error.message}`); }
app.listen(port, () => console.info(`ApplyTrack API listening on http://localhost:${port}`));

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { config } from '@/config/env';
import { errorHandler, notFoundHandler } from '@/middleware/errorHandler';

// Import routes
import authRoutes from '@/routes/auth';
import vehicleRoutes from '@/routes/vehicles';
import forecastRoutes from '@/routes/forecasts';
import bankAccountRoutes from '@/routes/bankAccounts';
import categoryRoutes from '@/routes/categories';
import creditCardRoutes from '@/routes/creditCards';
import transactionRoutes from '@/routes/transactions';
import pluggyRoutes from '@/routes/pluggy';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

// General middleware
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// API routes
app.use('/api/v1', (req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/forecasts', forecastRoutes);
app.use('/api/v1/bank-accounts', bankAccountRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/credit-cards', creditCardRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/api/v1/pluggy', pluggyRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📊 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Frontend URL: ${config.frontendUrl}`);
});

export default app;

// [ChorstShield FINA-25] Security Verification Guard (act-bola) - 2026-11-27T11:52:45.760Z

import path from 'path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';
import { sanitizeRequest } from './middleware/sanitize';
import adminRoutes from './routes/adminRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import authRoutes from './routes/authRoutes';
import leadRoutes from './routes/leadRoutes';
import publicRoutes from './routes/publicRoutes';
import siteImageRoutes from './routes/siteImageRoutes';
import { getUploadFile } from './controllers/siteImageController';

export interface CreateAppOptions {
  ensureDb?: express.RequestHandler;
}

export function createApp(options?: CreateAppOptions) {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const dynamicOrigins = [
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
    'https://www-taxvatlawaid-com.vercel.app',
    'https://wwwtaxvatlawaidcomlandingpage.vercel.app',
    'https://taxvatlawaid.com',
    'https://www.taxvatlawaid.com',
  ];

  const allowedOrigins = Array.from(
    new Set(
      [...env.corsOrigin.split(','), ...dynamicOrigins]
        .map((o) => o.trim())
        .filter(Boolean)
    )
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`Origin ${origin} not allowed by CORS`));
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(sanitizeRequest);

  // Serve static uploaded images
  const frontendUploadDir = path.resolve(__dirname, '../../../frontend/public/uploads');
  const backendUploadDir = path.resolve(process.cwd(), 'public/uploads');
  app.use('/uploads', express.static(frontendUploadDir));
  app.use('/uploads', express.static(backendUploadDir));
  app.use('/api/uploads', express.static(frontendUploadDir));
  app.use('/api/uploads', express.static(backendUploadDir));
  app.get('/uploads/:filename', getUploadFile);
  app.get('/api/uploads/:filename', getUploadFile);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'TaxVat LawAid API',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', apiLimiter);
  if (options?.ensureDb) {
    app.use('/api', options.ensureDb);
  }
  app.use('/api/auth', authRoutes);
  app.use('/api/appointments', appointmentRoutes);
  app.use('/api/leads', leadRoutes);
  app.use('/api/site-images', siteImageRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}


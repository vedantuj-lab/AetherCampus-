import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import swaggerUi from 'swagger-ui-express';
import { createServer as createViteServer } from 'vite';
import { db } from './server/config/database.ts';
import { apiRateLimiter } from './server/middleware/rateLimiter.ts';
import { globalErrorHandler, notFoundApiHandler } from './server/middleware/errorHandler.ts';
import authRoutes from './server/routes/authRoutes.ts';
import studentRoutes from './server/routes/studentRoutes.ts';
import analyticsRoutes from './server/routes/analyticsRoutes.ts';
import erpRoutes from './server/routes/erpRoutes.ts';
import { openApiSpec } from './server/swagger/openApiSpec.ts';

const PORT = 3000;
const bootTimestamp = Date.now();

async function bootstrapServer() {
  await db.init();

  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS policy'));
      },
      credentials: false,
    })
  );

  app.use(morgan('short'));
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRateLimiter);

  // Health & Diagnostics
  app.get('/api/health', async (_req, res) => {
    const start = performance.now();
    const analytics = await db.getDashboardAnalytics();
    const latencyMs = Number((performance.now() - start).toFixed(2));
    const storage = db.getStorageInfo();

    res.json({
      success: true,
      status: 'operational',
      service: 'NewPart API',
      version: '1.0.0',
      uptimeSeconds: Math.floor((Date.now() - bootTimestamp) / 1000),
      queryLatencyMs: latencyMs,
      database: storage,
      metrics: {
        totalStudents: analytics.studentCount,
        activeStudents: analytics.activeStudents,
        departments: analytics.departmentBreakdown.length,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Postman Collection Download
  app.get('/api/postman-collection', (_req, res) => {
    const collectionPath = path.resolve(process.cwd(), 'postman', 'NewPart_API.postman_collection.json');
    if (!fs.existsSync(collectionPath)) {
      res.status(404).json({ success: false, error: 'Postman collection not found' });
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="NewPart_API.postman_collection.json"');
    res.sendFile(collectionPath);
  });

  // SQL Schema Inspector
  app.get('/api/schema-sql', (_req, res) => {
    const schemaPath = path.resolve(process.cwd(), 'sql', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      res.status(404).json({ success: false, error: 'Schema SQL not found' });
      return;
    }
    res.type('text/plain').send(fs.readFileSync(schemaPath, 'utf8'));
  });

  // Swagger OpenAPI Docs
  app.get('/api-docs.json', (_req, res) => {
    res.json(openApiSpec);
  });
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: 'NewPart API — Swagger Documentation',
      customCss: '.swagger-ui .topbar { display: none }',
    })
  );

  // Domain API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api', analyticsRoutes);
  app.use('/api', erpRoutes);

  // API 404 fallback
  app.use('/api', notFoundApiHandler);

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(globalErrorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NewPart API platform running at http://localhost:${PORT}`);
    console.log(`Swagger UI available at http://localhost:${PORT}/api-docs`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Failed to start NewPart API server:', err);
  process.exit(1);
});

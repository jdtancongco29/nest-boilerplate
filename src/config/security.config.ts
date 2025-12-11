import { registerAs } from '@nestjs/config';

export default registerAs('security', () => ({
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:3000',
    'http://localhost:4200',
  ],
  rateLimitTtl: parseInt(process.env.RATE_LIMIT_TTL, 10) || 60,
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  csrfSecret: process.env.CSRF_SECRET || 'your-csrf-secret',
}));

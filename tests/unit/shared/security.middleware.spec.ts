import express from 'express';
import request from 'supertest';

describe('CORS middleware', () => {
  beforeAll(() => {
    process.env.NODE_ENV = 'production';
    process.env.DATABASE_URL = 'postgresql://user:password@localhost:5432/avs';
    process.env.JWT_SECRET = 'test-secret';
    process.env.SUPER_ADMIN_EMAIL = 'admin@example.test';
    process.env.SUPER_ADMIN_PASSWORD = 'test-password-123';
    process.env.STORAGE_PROVIDER = 's3';
    process.env.AWS_REGION = 'eu-west-1';
    process.env.AWS_BUCKET = 'test-assets';
    process.env.AWS_ACCESS_KEY_ID = 'test-access-key';
    process.env.AWS_SECRET_ACCESS_KEY = 'test-secret-key';
    process.env.ALLOWED_ORIGINS = 'https://buni.ideploy.site';
  });

  it('does not reject POST requests without an Origin header', async () => {
    const { corsMiddleware } = await import('@/shared/middlewares/security.middleware');
    const app = express();
    app.use(corsMiddleware);
    app.post('/patterns/kente-asante/view', (_req, res) => res.sendStatus(204));

    await request(app).post('/patterns/kente-asante/view').expect(204);
  });

  it('allows configured browser origins', async () => {
    const { corsMiddleware } = await import('@/shared/middlewares/security.middleware');
    const app = express();
    app.use(corsMiddleware);
    app.get('/health', (_req, res) => res.sendStatus(204));

    await request(app)
      .get('/health')
      .set('Origin', 'https://buni.ideploy.site')
      .expect('Access-Control-Allow-Origin', 'https://buni.ideploy.site')
      .expect(204);
  });
});

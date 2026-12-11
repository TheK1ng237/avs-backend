import { parseEnvironment } from '../../../src/config/env';

const requiredEnvironment = {
  DATABASE_URL: 'postgresql://user:password@localhost:5432/avs',
  JWT_SECRET: 'test-secret',
  SUPER_ADMIN_EMAIL: 'admin@example.test',
  SUPER_ADMIN_PASSWORD: 'test-password-123',
};

describe('parseEnvironment', () => {
  it('reports missing core variables without exposing values', () => {
    expect(() => parseEnvironment({})).toThrow('DATABASE_URL');
    expect(() => parseEnvironment({ DATABASE_URL: requiredEnvironment.DATABASE_URL })).toThrow(
      'JWT_SECRET',
    );
  });

  it('requires all credentials for the selected storage provider', () => {
    expect(() =>
      parseEnvironment({
        ...requiredEnvironment,
        STORAGE_PROVIDER: 's3',
        AWS_REGION: 'eu-west-1',
      }),
    ).toThrow('AWS_BUCKET');
  });

  it('applies defaults when optional integrations are disabled', () => {
    const env = parseEnvironment({
      ...requiredEnvironment,
      STORAGE_PROVIDER: 'supabase',
      SUPABASE_URL: 'https://storage.example.com',
      SUPABASE_SERVICE_ROLE_KEY: 'test-key',
      STORAGE_BUCKET: 'test-assets',
    });

    expect(env.PORT).toBe(4000);
    expect(env.API_VERSION).toBe('v1');
    expect(env.ALLOWED_ORIGINS).toEqual(['http://localhost:3000']);
  });
});

import dotenv from 'dotenv';
import { z } from 'zod';

const optionalString = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() || undefined : value),
  z.string().optional(),
);

const optionalUrl = optionalString.pipe(z.string().url().optional());

const environmentSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    API_VERSION: z.string().trim().min(1).default('v1'),
    APP_NAME: z.string().trim().min(1).default('AVS Backend API'),
    DATABASE_URL: z
      .string()
      .trim()
      .min(1, 'is required')
      .refine((value) => {
        try {
          const url = new URL(value);
          return ['postgres:', 'postgresql:'].includes(url.protocol) && Boolean(url.hostname);
        } catch {
          return false;
        }
      }, 'must be a valid PostgreSQL URL'),
    JWT_SECRET: z.string().trim().min(1, 'is required'),
    JWT_REFRESH_SECRET: optionalString,
    SUPER_ADMIN_EMAIL: z.string().trim().email(),
    SUPER_ADMIN_PASSWORD: z
      .string()
      .min(12, 'must contain at least 12 characters')
      .refine((value) => value.trim().length >= 12, 'must contain at least 12 non-space characters'),
    SUPER_ADMIN_NAME: z.string().trim().min(1).default('Super Admin AVS'),
    JWT_EXPIRES_IN: optionalString,
    JWT_REFRESH_EXPIRES_IN: optionalString,
    FRONTEND_URL: optionalUrl,
    ALLOWED_ORIGINS: z
      .string()
      .default('http://localhost:3000')
      .transform((value) => value.split(',').map((origin) => origin.trim()))
      .pipe(z.array(z.string().url()).min(1)),
    REDIS_URL: optionalUrl,
    RESEND_API_KEY: optionalString,
    SMTP_HOST: optionalString,
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).optional(),
    SMTP_USER: optionalString,
    SMTP_PASS: optionalString,
    EMAIL_FROM: optionalString,
    STORAGE_PROVIDER: z.preprocess(
      (value) =>
        typeof value === 'string' && value.trim()
          ? value.trim().toLowerCase()
          : undefined,
      z.enum(['supabase', 'cloudinary', 's3', 'aws']).optional(),
    ),
    STORAGE_BUCKET: optionalString,
    SUPABASE_URL: optionalUrl,
    SUPABASE_SERVICE_ROLE_KEY: optionalString,
    AWS_REGION: optionalString,
    AWS_BUCKET: optionalString,
    AWS_ACCESS_KEY_ID: optionalString,
    AWS_SECRET_ACCESS_KEY: optionalString,
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
    FIREBASE_SERVICE_ACCOUNT: optionalString,
    FIREBASE_BUCKET: optionalString,
    SENTRY_DSN: optionalUrl,
    LOG_LEVEL: z
      .enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly'])
      .default('info'),
  })
  .superRefine((env, context) => {
    const requireGroup = (
      enabled: boolean,
      keys: Array<keyof typeof env>,
      feature: string,
    ) => {
      if (!enabled) return;

      for (const key of keys) {
        if (!env[key]) {
          context.addIssue({
            code: 'custom',
            path: [key],
            message: `is required when ${feature} is configured`,
          });
        }
      }
    };

    const provider = env.STORAGE_PROVIDER;
    if (
      !provider &&
      !env.SUPABASE_URL &&
      !env.SUPABASE_SERVICE_ROLE_KEY &&
      !env.STORAGE_BUCKET &&
      !env.CLOUDINARY_CLOUD_NAME &&
      !env.CLOUDINARY_API_KEY &&
      !env.CLOUDINARY_API_SECRET &&
      !env.AWS_REGION &&
      !env.AWS_BUCKET &&
      !env.AWS_ACCESS_KEY_ID &&
      !env.AWS_SECRET_ACCESS_KEY
    ) {
      context.addIssue({
        code: 'custom',
        path: ['STORAGE_PROVIDER'],
        message: 'configure a storage provider and its credentials',
      });
    }

    requireGroup(
      provider === 'supabase' ||
        (!provider &&
          Boolean(
            env.SUPABASE_URL ||
              env.SUPABASE_SERVICE_ROLE_KEY ||
              env.STORAGE_BUCKET,
          )),
      ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'STORAGE_BUCKET'],
      'Supabase Storage',
    );
    requireGroup(
      provider === 'cloudinary' ||
        (!provider &&
          Boolean(
            env.CLOUDINARY_CLOUD_NAME ||
              env.CLOUDINARY_API_KEY ||
              env.CLOUDINARY_API_SECRET,
          )),
      ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'],
      'Cloudinary Storage',
    );
    requireGroup(
      provider === 's3' ||
        provider === 'aws' ||
        (!provider &&
          Boolean(
            env.AWS_REGION ||
              env.AWS_BUCKET ||
              env.AWS_ACCESS_KEY_ID ||
              env.AWS_SECRET_ACCESS_KEY,
          )),
      ['AWS_REGION', 'AWS_BUCKET', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'],
      'AWS Storage',
    );

    if (env.FIREBASE_SERVICE_ACCOUNT || env.FIREBASE_BUCKET) {
      requireGroup(
        true,
        ['FIREBASE_SERVICE_ACCOUNT', 'FIREBASE_BUCKET'],
        'Firebase Storage',
      );

      if (env.FIREBASE_SERVICE_ACCOUNT) {
        try {
          JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
        } catch {
          context.addIssue({
            code: 'custom',
            path: ['FIREBASE_SERVICE_ACCOUNT'],
            message: 'must contain valid JSON',
          });
        }
      }
    }

    if (env.RESEND_API_KEY || env.SMTP_PASS) {
      requireGroup(true, ['EMAIL_FROM', 'FRONTEND_URL'], 'password-reset email');
    }
  });

export type Environment = z.infer<typeof environmentSchema>;

let cachedEnvironment: Environment | undefined;

export function parseEnvironment(source: NodeJS.ProcessEnv = process.env): Environment {
  const missingRequired = (
    ['DATABASE_URL', 'JWT_SECRET', 'SUPER_ADMIN_EMAIL', 'SUPER_ADMIN_PASSWORD'] as const
  ).filter(
    (key) => typeof source[key] !== 'string' || !source[key]?.trim(),
  );
  if (missingRequired.length > 0) {
    throw new Error(
      `Configuration d'environnement invalide :\n${missingRequired
        .map((key) => `- ${key}: is required`)
        .join('\n')}`,
    );
  }

  const result = environmentSchema.safeParse(source);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `- ${issue.path.join('.') || 'environment'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Configuration d'environnement invalide :\n${issues}`);
  }

  return result.data;
}

export function loadEnvironment(): Environment {
  dotenv.config();
  cachedEnvironment = parseEnvironment();
  return cachedEnvironment;
}

export function getEnvironment(): Environment {
  return cachedEnvironment ?? loadEnvironment();
}

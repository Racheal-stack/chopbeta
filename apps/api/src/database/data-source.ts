import { DataSource } from 'typeorm';
import { resolve } from 'node:path';
import { envValidationSchema } from '../config/env.validation';

const { error } = envValidationSchema.validate(process.env, {
  allowUnknown: true,
  abortEarly: false,
});

if (error) {
  throw new Error(`Configuration error: ${error.message}`);
}

export const AppDataSource = new DataSource({
  type: 'postgres',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  entities: [
    resolve(process.cwd(), 'dist/**/*.entity.js'),
  ],

  migrations: [
    resolve(process.cwd(), 'dist/database/migrations/*.js'),
  ],

  migrationsTableName: 'migrations',

  synchronize: false,
  migrationsRun: false,

  logging: ['error', 'warn'],
});
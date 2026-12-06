import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { postgresOptions } from './database-options';

if (existsSync('.env')) process.loadEnvFile();
export default new DataSource(postgresOptions());

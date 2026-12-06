import { DataSourceOptions } from 'typeorm';
import { User } from './auth/user.entity';
import { Accounts1700000001000 } from './migrations/1700000001000-accounts';

export function postgresOptions(url = process.env.DATABASE_URL): DataSourceOptions {
  if (!url) throw new Error('DATABASE_URL is required');
  return {
    type: 'postgres',
    url,
    entities: [User],
    migrations: [Accounts1700000001000],
    synchronize: false,
  };
}

import { DataSource } from 'typeorm';
import {
  TransactionEntity,
  FlaggedTransactionEntity,
  // PartnerEntity,
  // MemberEntity
} from './entities';
import * as dotenv from 'dotenv';
dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'fincard_user',
  password: process.env.DB_PASS || 'fincard_pass',
  database: process.env.DB_NAME || 'fincard_db',
  // synchronize: true,
  synchronize: false,
  logging: false,
  entities: [TransactionEntity, FlaggedTransactionEntity],
  // entities: [TransactionEntity, FlaggedTransactionEntity, PartnerEntity, MemberEntity],
  // migrations: [__dirname + '/migrations/*.ts'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],

  migrationsRun: true,
  // migrationsRun: true,
  subscribers: [],
});

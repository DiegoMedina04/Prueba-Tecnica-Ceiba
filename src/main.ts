import 'reflect-metadata';
import fastify from 'fastify';
import multipart from '@fastify/multipart';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import path from 'path';

import { AppDataSource } from './infrastructure/database/typeorm/data-source';
import { TypeOrmTransactionRepository } from './infrastructure/database/typeorm/repositories/TypeOrmTransactionRepository';
import { TransactionEntity, FlaggedTransactionEntity } from './infrastructure/database/typeorm/entities';
import { LocalFileStorageService } from './infrastructure/storage/LocalFileStorageService';
import { LocalCatalogService } from './infrastructure/catalog/LocalCatalogService';
import { BusinessRulesService } from './domain/services/BusinessRulesService';
import { UploadTransactionsUseCase } from './application/use-cases/UploadTransactionsUseCase';
import { GetSettlementUseCase } from './application/use-cases/GetSettlementUseCase';
import { TransactionsController, SettlementsController } from './interfaces/http/controllers';
import { setupRoutes } from './interfaces/http/routes';

async function bootstrap() {
  const app = fastify({ logger: true });

  // Register multipart support
  await app.register(multipart);

  // Register Swagger
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'FinCard Loyalty API',
        description: 'API for Points and Partners Settlement',
        version: '1.0.0'
      },
      servers: [{ url: 'http://localhost:3000' }]
    }
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'full',
      deepLinking: false
    }
  });

  try {
    // Initialize Database
    await AppDataSource.initialize().then(() => {
      app.log.info('Base de datos inicializada!!');
    }).catch((error) => {
      app.log.error(error);
      process.exit(1);
    });

    // Manual Dependency Injection
    const txRepo = new TypeOrmTransactionRepository(
      AppDataSource.getRepository(TransactionEntity),
      AppDataSource.getRepository(FlaggedTransactionEntity)
    );
    const fileStorage = new LocalFileStorageService(path.join(__dirname, '../storage'));
    const catalogService = new LocalCatalogService(path.join(__dirname, '../catalog'));
    const businessRules = new BusinessRulesService(txRepo);

    const uploadUseCase = new UploadTransactionsUseCase(businessRules, txRepo, fileStorage, catalogService);
    const getSettlementUseCase = new GetSettlementUseCase(txRepo);

    const txController = new TransactionsController(uploadUseCase);
    const setController = new SettlementsController(getSettlementUseCase);

    // Setup Routes
    setupRoutes(app, txController, setController);

    // Start server
    const port = parseInt(process.env.PORT || '3000');
    await app.listen({ port, host: '0.0.0.0' });
    app.log.info(`Server listening on port ${port}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

bootstrap();

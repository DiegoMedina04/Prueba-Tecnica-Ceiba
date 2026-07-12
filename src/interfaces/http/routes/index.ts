import { FastifyInstance } from 'fastify';
import { TransactionsController, SettlementsController } from '../controllers';
import { uploadTransactionsSchema, getSettlementSchema } from '../schemas';

export function setupRoutes(
  app: FastifyInstance,
  transactionsController: TransactionsController,
  settlementsController: SettlementsController
) {
  app.post('/api/v1/transactions/upload', { schema: uploadTransactionsSchema as any }, transactionsController.upload.bind(transactionsController));
  app.get('/api/v1/settlements/:partner_id', { schema: getSettlementSchema as any }, settlementsController.getSettlement.bind(settlementsController));
}

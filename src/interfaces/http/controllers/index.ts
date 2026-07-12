import { FastifyRequest, FastifyReply } from 'fastify';
import { UploadTransactionsUseCase } from '../../../application/use-cases/UploadTransactionsUseCase';
import { GetSettlementUseCase } from '../../../application/use-cases/GetSettlementUseCase';
import { getSettlementQuerySchema } from '../../../application/validators';

export class TransactionsController {
  constructor(private readonly uploadUseCase: UploadTransactionsUseCase) {}

  public async upload(request: FastifyRequest, reply: FastifyReply) {
    const data = await request.file();
    if (!data) {
      return reply.status(400).send({ error: 'No file provided' });
    }

    const fileBuffer = await data.toBuffer();

    try {
      const result = await this.uploadUseCase.execute(fileBuffer);
      return reply.status(200).send(result);
    } catch (error: any) {
      if (error.validationErrors) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: error.validationErrors
        });
      }
      return reply.status(500).send({ error: 'Internal server error', message: error.message });
    }
  }
}

export class SettlementsController {
  constructor(private readonly getSettlementUseCase: GetSettlementUseCase) {}

  public async getSettlement(request: FastifyRequest<{ Params: { partner_id: string }, Querystring: { from: string, to: string } }>, reply: FastifyReply) {
    const { partner_id } = request.params;
    const { from, to } = request.query;

    const validation = getSettlementQuerySchema.safeParse({ from, to });
    if (!validation.success) {
      return reply.status(400).send({ error: 'Invalid query parameters', details: validation.error.issues });
    }

    try {
      const result = await this.getSettlementUseCase.execute(partner_id, from, to);
      return reply.status(200).send(result);
    } catch (error: any) {
      return reply.status(500).send({ error: 'Internal server error', message: error.message });
    }
  }
}

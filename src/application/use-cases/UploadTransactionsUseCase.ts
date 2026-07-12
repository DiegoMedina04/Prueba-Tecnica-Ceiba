import { parse } from 'csv-parse';
import { randomUUID, createHash } from 'crypto';
import { Transaction } from '../../domain/entities';
import { BusinessRulesService } from '../../domain/services/BusinessRulesService';
import { TransactionRepository, FileStorageService, CatalogService } from '../../domain/ports';
import { transactionRowSchema } from '../validators';

export interface UploadResult {
  batch_id: string;
  total_valid: number;
  total_rejected: number;
  message: string;
}

export class UploadTransactionsUseCase {
  constructor(
    private readonly businessRulesService: BusinessRulesService,
    private readonly transactionRepo: TransactionRepository,
    private readonly fileStorage: FileStorageService,
    private readonly catalogService: CatalogService
  ) {}

  public async execute(fileBuffer: Buffer): Promise<UploadResult> {
    const records: any[] = [];
    const errors: any[] = [];
    const transactionIds = new Set<string>();

    const parser = parse(fileBuffer, { columns: true, skip_empty_lines: true });

    let rowNumber = 1;
    for await (const record of parser) {
      rowNumber++;
      const validation = transactionRowSchema.safeParse(record);

      if (!validation.success) {
        errors.push({
          row: rowNumber,
          errors: validation.error.issues.map(e => ({ field: e.path.join('.'), message: e.message }))
        });
        continue;
      }

      const tx = validation.data as Transaction;

      if (transactionIds.has(tx.transaction_id)) {
        errors.push({
          row: rowNumber,
          errors: [{ field: 'transaction_id', message: 'Duplicate transaction_id in file' }]
        });
      } else {
        transactionIds.add(tx.transaction_id);
      }

      records.push(tx);
    }

    if (errors.length > 0) {
      const err = new Error('Validation failed');
      (err as any).validationErrors = errors;
      throw err;
    }

    const { valid, flagged } = await this.businessRulesService.evaluateBatch(records);
    const batchId = randomUUID();
    const processedAt = new Date();

    const partnerIdForStorage = valid.length > 0 ? valid[0].partner_id : 'UNKNOWN';
    const year = processedAt.getUTCFullYear().toString();
    const month = (processedAt.getUTCMonth() + 1).toString().padStart(2, '0');

    if (valid.length > 0) {
      for (const tx of valid) {
        tx.batch_id = batchId;
        tx.processed_at = processedAt;
      }
      await this.transactionRepo.saveMany(valid);
    }
    if (flagged.length > 0) {
      await this.transactionRepo.saveFlaggedMany(flagged);
    }

    const fileHash = createHash('sha256').update(fileBuffer).digest('hex');

    const manifest = {
      batch_id: batchId,
      processed_at: processedAt.toISOString(),
      total_valid: valid.length,
      total_rejected: flagged.length,
      errors: flagged.map(f => ({ transaction_id: f.original_transaction_id, reason: f.reason })),
      file_sha256: fileHash
    };

    await this.fileStorage.saveFile(partnerIdForStorage, year, month, fileBuffer, manifest);
    await this.catalogService.updateCatalog(batchId, processedAt);

    return {
      batch_id: batchId,
      total_valid: valid.length,
      total_rejected: flagged.length,
      message: 'File processed successfully'
    };
  }
}

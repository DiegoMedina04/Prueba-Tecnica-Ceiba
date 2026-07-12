import * as fs from 'fs/promises';
import * as path from 'path';
import { CatalogService } from '../../domain/ports';

export class LocalCatalogService implements CatalogService {
  constructor(private readonly catalogPath: string) { }

  async updateCatalog(batchId: string, processedAt: Date): Promise<void> {
    const filePath = path.join(this.catalogPath, 'fincard_loyalty_transactions.json');
    let catalog: { schema: any[], batches: any[] } = { schema: [], batches: [] };

    try {
      const data = await fs.readFile(filePath, 'utf8');
      catalog = JSON.parse(data);
    } catch (e) {
      // File does not exist or invalid, start fresh
      catalog.schema = [
        { name: 'transaction_id', type: 'string' },
        { name: 'member_id', type: 'string' },
        { name: 'partner_id', type: 'string' },
        { name: 'points_earned', type: 'integer' },
        { name: 'points_redeemed', type: 'integer' },
        { name: 'transaction_date', type: 'date' },
        { name: 'partner_name', type: 'string' },
        { name: 'processed_at', type: 'timestamp' },
        { name: 'batch_id', type: 'string' }
      ];
    }

    catalog.batches.push({
      batch_id: batchId,
      processed_at: processedAt.toISOString()
    });

    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(catalog, null, 2));
  }
}

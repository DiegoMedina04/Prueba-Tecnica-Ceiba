import * as fs from 'fs/promises';
import * as path from 'path';
import { FileStorageService } from '../../domain/ports';

export class LocalFileStorageService implements FileStorageService {
  constructor(private readonly basePath: string) {}

  async saveFile(partnerId: string, year: string, month: string, fileBuffer: Buffer, manifest: any): Promise<void> {
    const dirPath = path.join(this.basePath, year, month, partnerId);
    
    await fs.mkdir(dirPath, { recursive: true });

    const batchId = manifest.batch_id;
    const csvPath = path.join(dirPath, `${batchId}.csv`);
    const manifestPath = path.join(dirPath, `${batchId}_manifest.json`);

    await fs.writeFile(csvPath, fileBuffer);
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
  }
}

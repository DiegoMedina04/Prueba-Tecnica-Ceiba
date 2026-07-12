import { Transaction, FlaggedTransaction } from '../entities';

export interface DailyMemberAggregate {
  member_id: string;
  transaction_date: string;
  total_net_points: number;
  transaction_count_by_partner: Record<string, number>;
}

export interface DailyPartnerAggregate {
  partner_id: string;
  transaction_date: string;
  total_transactions: number;
  redeemed_transactions: number;
}

export interface TransactionRepository {
  saveMany(transactions: Transaction[]): Promise<void>;
  saveFlaggedMany(flagged: FlaggedTransaction[]): Promise<void>;
  getDailyMemberAggregates(memberIds: string[], dates: string[]): Promise<DailyMemberAggregate[]>;
  getDailyPartnerAggregates(partnerIds: string[], dates: string[]): Promise<DailyPartnerAggregate[]>;
  getSettlement(partnerId: string, fromDate: string, toDate: string): Promise<any>;
}

export interface FileStorageService {
  saveFile(partnerId: string, year: string, month: string, fileBuffer: Buffer, manifest: any): Promise<void>;
}

export interface CatalogService {
  updateCatalog(batchId: string, processedAt: Date): Promise<void>;
}

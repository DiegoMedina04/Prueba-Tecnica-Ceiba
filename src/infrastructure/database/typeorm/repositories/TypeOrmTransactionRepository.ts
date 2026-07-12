import { Repository, In } from 'typeorm';
import { Transaction, FlaggedTransaction } from '../../../../domain/entities';
import { TransactionRepository, DailyMemberAggregate, DailyPartnerAggregate } from '../../../../domain/ports';
import { TransactionEntity, FlaggedTransactionEntity } from '../entities';

export class TypeOrmTransactionRepository implements TransactionRepository {
  constructor(
    private readonly txRepo: Repository<TransactionEntity>,
    private readonly flaggedTxRepo: Repository<FlaggedTransactionEntity>
  ) { }

  async saveMany(transactions: Transaction[]): Promise<void> {
    const chunks = [];
    const CHUNK_SIZE = 500;
    for (let i = 0; i < transactions.length; i += CHUNK_SIZE) {
      chunks.push(transactions.slice(i, i + CHUNK_SIZE));
    }
    for (const chunk of chunks) {
      await this.txRepo.save(chunk);
    }
  }

  async saveFlaggedMany(flagged: FlaggedTransaction[]): Promise<void> {
    const chunks = [];
    const CHUNK_SIZE = 500;
    for (let i = 0; i < flagged.length; i += CHUNK_SIZE) {
      chunks.push(flagged.slice(i, i + CHUNK_SIZE));
    }
    for (const chunk of chunks) {
      await this.flaggedTxRepo.save(chunk);
    }
  }

  async getDailyMemberAggregates(memberIds: string[], dates: string[]): Promise<DailyMemberAggregate[]> {
    if (memberIds.length === 0 || dates.length === 0) return [];

    const raw = await this.txRepo.find({
      where: {
        member_id: In(memberIds),
        transaction_date: In(dates)
      }
    });

    const aggregates: Record<string, DailyMemberAggregate> = {};
    for (const tx of raw) {
      const key = `${tx.member_id}_${tx.transaction_date}`;
      if (!aggregates[key]) {
        aggregates[key] = {
          member_id: tx.member_id,
          transaction_date: tx.transaction_date,
          total_net_points: 0,
          transaction_count_by_partner: {}
        };
      }
      aggregates[key].total_net_points += (tx.points_earned - tx.points_redeemed);
      aggregates[key].transaction_count_by_partner[tx.partner_id] =
        (aggregates[key].transaction_count_by_partner[tx.partner_id] || 0) + 1;
    }

    return Object.values(aggregates);
  }

  async getDailyPartnerAggregates(partnerIds: string[], dates: string[]): Promise<DailyPartnerAggregate[]> {
    if (partnerIds.length === 0 || dates.length === 0) return [];

    const raw = await this.txRepo.find({
      where: {
        partner_id: In(partnerIds),
        transaction_date: In(dates)
      }
    });

    const aggregates: Record<string, DailyPartnerAggregate> = {};
    for (const tx of raw) {
      const key = `${tx.partner_id}_${tx.transaction_date}`;
      if (!aggregates[key]) {
        aggregates[key] = {
          partner_id: tx.partner_id,
          transaction_date: tx.transaction_date,
          total_transactions: 0,
          redeemed_transactions: 0
        };
      }
      aggregates[key].total_transactions += 1;
      if (tx.points_redeemed > 0) {
        aggregates[key].redeemed_transactions += 1;
      }
    }

    return Object.values(aggregates);
  }

  async getSettlement(partnerId: string, fromDate: string, toDate: string): Promise<any> {
    const daily = await this.txRepo.createQueryBuilder('tx')
      .select('tx.transaction_date', 'transaction_date')
      .addSelect('COUNT(*)', 'tx_count')
      .addSelect('SUM(tx.points_earned)', 'earned')
      .addSelect('SUM(tx.points_redeemed)', 'redeemed')
      .where('tx.partner_id = :partnerId', { partnerId })
      .andWhere('tx.transaction_date >= :fromDate', { fromDate })
      .andWhere('tx.transaction_date <= :toDate', { toDate })
      .groupBy('tx.transaction_date')
      .orderBy('tx.transaction_date', 'ASC')
      .getRawMany();

    const uniqueMembersQuery = await this.txRepo.createQueryBuilder('tx')
      .select('COUNT(DISTINCT tx.member_id)', 'count')
      .where('tx.partner_id = :partnerId', { partnerId })
      .andWhere('tx.transaction_date >= :fromDate', { fromDate })
      .andWhere('tx.transaction_date <= :toDate', { toDate })
      .getRawOne();

    return {
      daily,
      uniqueMembers: uniqueMembersQuery ? uniqueMembersQuery.count : 0
    };
  }
}

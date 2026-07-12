import { Transaction, FlaggedTransaction } from '../entities';
import { randomUUID } from 'crypto';
import { TransactionRepository, DailyMemberAggregate, DailyPartnerAggregate } from '../ports';

export class BusinessRulesService {
  constructor(private readonly transactionRepo: TransactionRepository) {}

  public async evaluateBatch(transactions: Transaction[]): Promise<{ valid: Transaction[], flagged: FlaggedTransaction[] }> {
    const valid: Transaction[] = [];
    const flagged: FlaggedTransaction[] = [];

    const memberIds = [...new Set(transactions.map(t => t.member_id))];
    const partnerIds = [...new Set(transactions.map(t => t.partner_id))];
    const dates = [...new Set(transactions.map(t => t.transaction_date))];

    const memberAggregates = await this.transactionRepo.getDailyMemberAggregates(memberIds, dates);
    const partnerAggregates = await this.transactionRepo.getDailyPartnerAggregates(partnerIds, dates);

    const currentMemberState: Record<string, DailyMemberAggregate> = {};
    for (const agg of memberAggregates) {
      currentMemberState[`${agg.member_id}_${agg.transaction_date}`] = {
        ...agg,
        transaction_count_by_partner: { ...agg.transaction_count_by_partner }
      };
    }

    const currentPartnerState: Record<string, DailyPartnerAggregate> = {};
    for (const agg of partnerAggregates) {
      currentPartnerState[`${agg.partner_id}_${agg.transaction_date}`] = { ...agg };
    }

    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
    const today = new Date();

    for (const tx of transactions) {
      let isFlagged = false;
      let reason = '';

      const txDate = new Date(tx.transaction_date);
      if (txDate > today || txDate < twoYearsAgo) {
        isFlagged = true;
        reason = 'RN-04: Date is future or older than 2 years';
      }

      if (!isFlagged) {
        const memKey = `${tx.member_id}_${tx.transaction_date}`;
        if (!currentMemberState[memKey]) {
          currentMemberState[memKey] = {
            member_id: tx.member_id,
            transaction_date: tx.transaction_date,
            total_net_points: 0,
            transaction_count_by_partner: {}
          };
        }
        
        const partKey = `${tx.partner_id}_${tx.transaction_date}`;
        if (!currentPartnerState[partKey]) {
          currentPartnerState[partKey] = {
            partner_id: tx.partner_id,
            transaction_date: tx.transaction_date,
            total_transactions: 0,
            redeemed_transactions: 0
          };
        }

        const memState = currentMemberState[memKey];
        const partState = currentPartnerState[partKey];

        const netPoints = tx.points_earned - tx.points_redeemed;
        const newNetTotal = memState.total_net_points + netPoints;
        const newPartnerTxCount = (memState.transaction_count_by_partner[tx.partner_id] || 0) + 1;

        const newTotalPartnerTx = partState.total_transactions + 1;
        const newRedeemedTx = partState.redeemed_transactions + (tx.points_redeemed > 0 ? 1 : 0);

        if (newNetTotal > 10000) {
          isFlagged = true;
          reason = 'RN-01: Member exceeded 10,000 net points in a day';
        }
        else if (newPartnerTxCount > 5) {
          isFlagged = true;
          reason = 'RN-03: Member exceeded 5 transactions per partner in a day';
        }
        else if ((newRedeemedTx / newTotalPartnerTx) > 0.3) { 
          isFlagged = true;
          reason = 'RN-02: Partner exceeded 30% redeemed transactions limit';
        }

        if (!isFlagged) {
          memState.total_net_points = newNetTotal;
          memState.transaction_count_by_partner[tx.partner_id] = newPartnerTxCount;
          partState.total_transactions = newTotalPartnerTx;
          partState.redeemed_transactions = newRedeemedTx;
        }
      }

      if (isFlagged) {
        flagged.push({
          id: randomUUID(),
          original_transaction_id: tx.transaction_id,
          reason,
          flagged_at: new Date()
        });
      } else {
        valid.push(tx);
      }
    }

    return { valid, flagged };
  }
}

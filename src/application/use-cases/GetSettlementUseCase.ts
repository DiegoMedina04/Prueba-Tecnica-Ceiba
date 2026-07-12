import { TransactionRepository } from '../../domain/ports';

export interface SettlementDailyBreakdown {
  date: string;
  transactions: number;
  points_earned: number;
  points_redeemed: number;
  net_points_owed: number;
}

export interface SettlementReport {
  summary: {
    total_transactions: number;
    total_points_earned: number;
    total_points_redeemed: number;
    net_points_owed: number;
    unique_members: number;
  };
  daily_breakdown: SettlementDailyBreakdown[];
}

export class GetSettlementUseCase {
  constructor(private readonly transactionRepo: TransactionRepository) {}

  public async execute(partnerId: string, fromDate: string, toDate: string): Promise<SettlementReport> {
    const rawData = await this.transactionRepo.getSettlement(partnerId, fromDate, toDate);


    const startDate = new Date(fromDate);
    const endDate = new Date(toDate);

    const breakdownMap = new Map<string, SettlementDailyBreakdown>();
    
    for (let d = new Date(startDate); d <= endDate; d.setUTCDate(d.getUTCDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      breakdownMap.set(dateStr, {
        date: dateStr,
        transactions: 0,
        points_earned: 0,
        points_redeemed: 0,
        net_points_owed: 0
      });
    }

    let summary = {
      total_transactions: 0,
      total_points_earned: 0,
      total_points_redeemed: 0,
      internal_net_balance: 0,
      net_points_owed: 0,
      unique_members: 0
    };

    if (rawData && rawData.daily) {
      for (const row of rawData.daily) {
        const dateStr = new Date(row.transaction_date).toISOString().split('T')[0];
        if (breakdownMap.has(dateStr)) {
          const earned = Number(row.earned) || 0;
          const redeemed = Number(row.redeemed) || 0;
          const net = earned - redeemed;
          
          breakdownMap.set(dateStr, {
            date: dateStr,
            transactions: Number(row.tx_count) || 0,
            points_earned: earned,
            points_redeemed: redeemed,
            net_points_owed: net < 0 ? 0 : net
          });
          
          summary.total_transactions += Number(row.tx_count) || 0;
          summary.total_points_earned += earned;
          summary.total_points_redeemed += redeemed;
          summary.internal_net_balance += net;
        }
      }
    }

    summary.unique_members = rawData ? Number(rawData.uniqueMembers) || 0 : 0;
    summary.net_points_owed = summary.internal_net_balance < 0 ? 0 : summary.internal_net_balance;

    const breakdownArray = Array.from(breakdownMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    return {
      summary: {
        total_transactions: summary.total_transactions,
        total_points_earned: summary.total_points_earned,
        total_points_redeemed: summary.total_points_redeemed,
        net_points_owed: summary.net_points_owed,
        unique_members: summary.unique_members
      },
      daily_breakdown: breakdownArray
    };
  }
}

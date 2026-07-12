export interface Transaction {
  transaction_id: string;
  member_id: string;
  partner_id: string;
  points_earned: number;
  points_redeemed: number;
  transaction_date: string;
  partner_name: string;
  processed_at?: Date;
  batch_id?: string;
}

// export interface Partner {
//   partner_id: string;
//   partner_name: string;
// }

// export interface Member {
//   member_id: string;
//   member_name: string;
// }

export interface FlaggedTransaction {
  id: string;
  original_transaction_id: string;
  reason: string;
  flagged_at: Date;
}

export interface ProcessingBatch {
  batch_id: string;
  processed_at: Date;
  total_valid: number;
  total_rejected: number;
}

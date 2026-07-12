import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('transactions')
export class TransactionEntity {
  @PrimaryColumn('varchar')
  transaction_id!: string;

  @Column('varchar')
  member_id!: string;

  @Column('varchar')
  partner_id!: string;

  @Column('int')
  points_earned!: number;

  @Column('int')
  points_redeemed!: number;

  @Column({ type: 'date' })
  transaction_date!: string;

  @Column('varchar')
  partner_name!: string;

  @Column({ type: 'timestamp', nullable: true })
  processed_at!: Date;

  @Column({ type: 'varchar', nullable: true })
  batch_id!: string;
}

@Entity('transactions_flagged')
export class FlaggedTransactionEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('varchar')
  original_transaction_id!: string;

  @Column('varchar')
  reason!: string;

  @Column({ type: 'timestamp' })
  flagged_at!: Date;
}

// @Entity('partners')
// export class PartnerEntity {
//   @PrimaryColumn('varchar')
//   partner_id!: string;

//   @Column('varchar')
//   partner_name!: string;
// }

// @Entity('members')
// export class MemberEntity {
//   @PrimaryColumn('varchar')
//   member_id!: string;

//   @Column('varchar')
//   member_name!: string;
// }

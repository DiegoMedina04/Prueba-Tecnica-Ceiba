import { describe, it, expect, vi } from 'vitest';
import { BusinessRulesService } from '../../src/domain/services/BusinessRulesService';
import { TransactionRepository } from '../../src/domain/ports';
import { Transaction } from '../../src/domain/entities';

describe('BusinessRulesService', () => {
  const mockRepo = {
    saveMany: vi.fn(),
    saveFlaggedMany: vi.fn(),
    getDailyMemberAggregates: vi.fn().mockResolvedValue([]),
    getDailyPartnerAggregates: vi.fn().mockResolvedValue([]),
    getSettlement: vi.fn(),
  } as unknown as TransactionRepository;

  const service = new BusinessRulesService(mockRepo);

  it('should flag transaction if member exceeds 10,000 points daily (RN-01)', async () => {
    const txs: Transaction[] = [
      {
        transaction_id: 'TX1',
        member_id: 'MEM001',
        partner_id: 'PART01',
        points_earned: 11000,
        points_redeemed: 0,
        transaction_date: new Date().toISOString().split('T')[0],
        partner_name: 'Partner 1'
      }
    ];

    const result = await service.evaluateBatch(txs);
    expect(result.valid.length).toBe(0);
    expect(result.flagged.length).toBe(1);
    expect(result.flagged[0].reason).toContain('RN-01');
  });

  it('should flag transaction if partner exceeds 30% redeemed limit (RN-02)', async () => {
    const txs: Transaction[] = [
      {
        transaction_id: 'TX2',
        member_id: 'MEM002',
        partner_id: 'PART02',
        points_earned: 100,
        points_redeemed: 50, // 100% of txs are redeemed in this batch
        transaction_date: new Date().toISOString().split('T')[0],
        partner_name: 'Partner 2'
      }
    ];

    const result = await service.evaluateBatch(txs);
    expect(result.valid.length).toBe(0);
    expect(result.flagged.length).toBe(1);
    expect(result.flagged[0].reason).toContain('RN-02');
  });

  it('should flag transaction if member exceeds 5 txs per partner (RN-03)', async () => {
    const txs = Array.from({ length: 6 }).map((_, i) => ({
      transaction_id: `TX3_${i}`,
      member_id: 'MEM003',
      partner_id: 'PART03',
      points_earned: 100,
      points_redeemed: 0,
      transaction_date: new Date().toISOString().split('T')[0],
      partner_name: 'Partner 3'
    }));

    const result = await service.evaluateBatch(txs);
    expect(result.valid.length).toBe(5); // first 5 are valid
    expect(result.flagged.length).toBe(1); // 6th is flagged
    expect(result.flagged[0].reason).toContain('RN-03');
  });

  it('should flag transaction if date is future or older than 2 years (RN-04)', async () => {
    const txs: Transaction[] = [
      {
        transaction_id: 'TX4',
        member_id: 'MEM004',
        partner_id: 'PART04',
        points_earned: 100,
        points_redeemed: 0,
        transaction_date: '2050-01-01',
        partner_name: 'Partner 4'
      }
    ];

    const result = await service.evaluateBatch(txs);
    expect(result.valid.length).toBe(0);
    expect(result.flagged.length).toBe(1);
    expect(result.flagged[0].reason).toContain('RN-04');
  });
});

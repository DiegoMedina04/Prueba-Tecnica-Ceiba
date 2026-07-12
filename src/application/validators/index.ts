import { z } from 'zod';

export const transactionRowSchema = z.object({
  transaction_id: z.string().min(1),
  member_id: z.string().regex(/^MEM\d{3}$/, 'Must be MEM followed by 3 digits'),
  partner_id: z.string().regex(/^PART\d{2}$/, 'Must be PART followed by 2 digits'),
  points_earned: z.coerce.number().int().nonnegative(),
  points_redeemed: z.coerce.number().int().nonnegative(),
  transaction_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  partner_name: z.string().min(1)
});

export const getSettlementQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
});

export const uploadTransactionsSchema = {
  description: 'Upload transactions CSV file',
  tags: ['Transactions'],
  consumes: ['multipart/form-data'],
  response: {
    200: {
      description: 'Successful response',
      type: 'object',
      properties: {
        batch_id: { type: 'string' },
        total_valid: { type: 'number' },
        total_rejected: { type: 'number' },
        message: { type: 'string' }
      }
    },
    400: {
      description: 'Bad Request',
      type: 'object',
      properties: {
        error: { type: 'string' },
        details: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              row: { type: 'number' },
              errors: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    message: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

export const getSettlementSchema = {
  description: 'Get settlement report for a partner',
  tags: ['Settlements'],
  params: {
    type: 'object',
    properties: {
      partner_id: { type: 'string' }
    },
    required: ['partner_id']
  },
  querystring: {
    type: 'object',
    properties: {
      from: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      to: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }
    },
    required: ['from', 'to']
  },
  response: {
    200: {
      description: 'Successful response',
      type: 'object',
      properties: {
        summary: {
          type: 'object',
          properties: {
            total_transactions: { type: 'number' },
            total_points_earned: { type: 'number' },
            total_points_redeemed: { type: 'number' },
            net_points_owed: { type: 'number' },
            unique_members: { type: 'number' }
          }
        },
        daily_breakdown: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              date: { type: 'string' },
              transactions: { type: 'number' },
              points_earned: { type: 'number' },
              points_redeemed: { type: 'number' },
              net_points_owed: { type: 'number' }
            }
          }
        }
      }
    }
  }
};

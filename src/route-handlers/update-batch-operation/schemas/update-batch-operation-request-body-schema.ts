import { z } from 'zod';

import { rpsSchema } from '@/views/domain-batch-actions/schemas/rps-schema';

const updateBatchOperationRequestBodySchema = z
  .object({
    rps: rpsSchema.optional(),
    concurrency: z.number().int().positive().optional(),
  })
  .refine(
    ({ rps, concurrency }) => rps !== undefined || concurrency !== undefined,
    { message: 'Provide rps, concurrency or both' }
  );

export default updateBatchOperationRequestBodySchema;

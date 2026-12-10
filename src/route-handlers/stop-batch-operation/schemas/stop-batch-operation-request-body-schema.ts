import { z } from 'zod';

const stopBatchOperationRequestBodySchema = z.object({
  reason: z.string().min(1),
});

export default stopBatchOperationRequestBodySchema;

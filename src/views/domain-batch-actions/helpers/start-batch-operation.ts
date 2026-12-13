import request from '@/utils/request';

import {
  type StartBatchOperationParams,
  type StartBatchOperationResponse,
} from '../hooks/use-start-batch-action.types';

export default async function startBatchOperation({
  domain,
  cluster,
  query,
  reason,
  rps,
  batchType,
  signalParams,
}: StartBatchOperationParams): Promise<StartBatchOperationResponse> {
  return request(
    `/api/domains/${encodeURIComponent(domain)}/${encodeURIComponent(cluster)}/batch-operations`,
    {
      method: 'POST',
      body: JSON.stringify({
        batchType,
        query,
        reason,
        rps,
        signalParams: batchType === 'signal' ? signalParams : undefined,
      }),
    }
  ).then((res) => res.json());
}

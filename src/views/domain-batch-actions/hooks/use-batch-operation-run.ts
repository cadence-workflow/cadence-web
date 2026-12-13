'use client';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { type DescribeWorkflowResponse } from '@/route-handlers/describe-workflow/describe-workflow.types';
import {
  BATCH_ACTION_BATCHER_DOMAIN,
  BATCH_OPERATION_WORKFLOW_ID_PREFIX,
} from '@/route-handlers/list-batch-actions/list-batch-actions.constants';
import request from '@/utils/request';
import { RequestError } from '@/utils/request/request-error';

import {
  BATCH_RUN_LOOKUP_MAX_ATTEMPTS,
  BATCH_RUN_LOOKUP_RETRY_DELAY_MS,
} from '../domain-batch-actions.constants';

import {
  type BatchOperationRun,
  type UseBatchOperationRunParams,
} from './use-batch-operation-run.types';

// The BatchAPI start response only has the batch ID, but the batch actions UI
// is keyed on the workflow ID and run ID, so the run ID is read from the batch
// workflow in the batcher domain.
export default function useBatchOperationRun({
  domain,
  cluster,
  batchId,
}: UseBatchOperationRunParams): UseQueryResult<
  BatchOperationRun,
  RequestError
> {
  return useQuery<BatchOperationRun, RequestError>({
    queryKey: ['batchOperationRun', { domain, cluster, batchId }],
    queryFn: async () => {
      const workflowId = `${BATCH_OPERATION_WORKFLOW_ID_PREFIX}${domain}:${batchId}`;
      const description: DescribeWorkflowResponse = await request(
        `/api/domains/${encodeURIComponent(BATCH_ACTION_BATCHER_DOMAIN)}/${encodeURIComponent(cluster)}/workflows/${encodeURIComponent(workflowId)}`
      ).then((res) => res.json());

      return {
        workflowId,
        runId: description.workflowExecutionInfo?.workflowExecution?.runId,
      };
    },
    enabled: batchId !== undefined,
    // Only a not-found can be visibility lag; anything else won't recover.
    retry: (failureCount, error) =>
      error instanceof RequestError &&
      error.status === 404 &&
      failureCount < BATCH_RUN_LOOKUP_MAX_ATTEMPTS - 1,
    retryDelay: BATCH_RUN_LOOKUP_RETRY_DELAY_MS,
  });
}

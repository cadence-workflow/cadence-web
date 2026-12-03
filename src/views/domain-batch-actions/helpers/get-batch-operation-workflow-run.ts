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
  type GetBatchOperationWorkflowRunParams,
  type StartBatchActionResponse,
} from '../hooks/use-start-batch-action.types';

// The BatchAPI start response only has the batch id, but the batch actions UI
// is keyed on the workflow ID and run ID, so the run ID is read from the batch
// workflow in the batcher domain. The batch has already started at this point,
// so a failed lookup returns no run ID instead of failing the start.
export default async function getBatchOperationWorkflowRun({
  domain,
  cluster,
  batchId,
}: GetBatchOperationWorkflowRunParams): Promise<StartBatchActionResponse> {
  const workflowId = `${BATCH_OPERATION_WORKFLOW_ID_PREFIX}${domain}:${batchId}`;
  const url = `/api/domains/${encodeURIComponent(BATCH_ACTION_BATCHER_DOMAIN)}/${encodeURIComponent(cluster)}/workflows/${encodeURIComponent(workflowId)}`;

  for (let attempt = 1; attempt <= BATCH_RUN_LOOKUP_MAX_ATTEMPTS; attempt++) {
    try {
      const description: DescribeWorkflowResponse = await request(url).then(
        (res) => res.json()
      );
      return {
        workflowId,
        runId: description.workflowExecutionInfo?.workflowExecution?.runId,
      };
    } catch (e) {
      // Only a not-found can be visibility lag; anything else won't recover.
      if (!(e instanceof RequestError) || e.status !== 404) {
        return { workflowId };
      }
    }

    if (attempt < BATCH_RUN_LOOKUP_MAX_ATTEMPTS) {
      await new Promise((resolve) =>
        setTimeout(resolve, BATCH_RUN_LOOKUP_RETRY_DELAY_MS)
      );
    }
  }

  return { workflowId };
}

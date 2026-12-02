'use client';

import useConfigValue from '@/hooks/use-config-value/use-config-value';
import { BATCH_OPERATION_WORKFLOW_ID_PREFIX } from '@/route-handlers/list-batch-actions/list-batch-actions.constants';

import { type UseBatchOperationIdParams } from './use-batch-operation-id.types';

// Undefined means the generic workflow endpoints are used: the flag is off, or
// the batch was started before the BatchAPI and has no prefixed workflow ID.
export default function useBatchOperationId({
  domain,
  workflowId,
}: UseBatchOperationIdParams): string | undefined {
  const { data: isBatchApiEnabled } = useConfigValue(
    'BATCH_OPERATIONS_API_ENABLED'
  );

  const prefix = `${BATCH_OPERATION_WORKFLOW_ID_PREFIX}${domain}:`;
  if (!isBatchApiEnabled || !workflowId.startsWith(prefix)) {
    return undefined;
  }

  return workflowId.slice(prefix.length) || undefined;
}

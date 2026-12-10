'use client';

import useConfigValue from '@/hooks/use-config-value/use-config-value';
import { BATCH_OPERATION_WORKFLOW_ID_PREFIX } from '@/route-handlers/list-batch-actions/list-batch-actions.constants';

import {
  type UseBatchOperationIdParams,
  type UseBatchOperationIdResult,
} from './use-batch-operation-id.types';

// An undefined batchId means the generic workflow endpoints are used: the flag
// is off, or the batch was started before the BatchAPI and has no prefixed
// workflow ID. Batches with a prefixed ID wait for the flag to load.
export default function useBatchOperationId({
  domain,
  workflowId,
}: UseBatchOperationIdParams): UseBatchOperationIdResult {
  const { data: isBatchApiEnabled, isError } = useConfigValue(
    'BATCH_OPERATIONS_API_ENABLED'
  );

  const prefix = `${BATCH_OPERATION_WORKFLOW_ID_PREFIX}${domain}:`;
  if (!workflowId.startsWith(prefix)) {
    return { batchId: undefined, isFlagLoading: false, isFlagError: false };
  }

  if (isBatchApiEnabled === undefined) {
    return {
      batchId: undefined,
      isFlagLoading: !isError,
      isFlagError: isError,
    };
  }

  return {
    batchId: isBatchApiEnabled
      ? workflowId.slice(prefix.length) || undefined
      : undefined,
    isFlagLoading: false,
    isFlagError: false,
  };
}

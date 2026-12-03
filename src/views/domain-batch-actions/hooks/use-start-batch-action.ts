'use client';

import { useEffect, useRef } from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import useConfigValue from '@/hooks/use-config-value/use-config-value';
import {
  BATCH_ACTION_BATCHER_DOMAIN,
  BATCH_ACTION_DOMAIN_SEARCH_ATTRIBUTE,
  BATCH_ACTION_WORKFLOW_TYPE,
} from '@/route-handlers/list-batch-actions/list-batch-actions.constants';
import request from '@/utils/request';
import { type RequestError } from '@/utils/request/request-error';

import {
  BATCH_ACTION_EXECUTION_TIMEOUT_SECONDS,
  BATCH_ACTION_LIST_INVALIDATE_TIMEOUT_MS,
  BATCH_ACTION_TASK_LIST,
  BATCH_OPERATIONS_FLAG_ERROR,
  BATCH_OPERATIONS_FLAG_LOADING_ERROR,
} from '../domain-batch-actions.constants';
import buildBatchActionPayload from '../helpers/build-batch-action-payload';
import getBatchOperationWorkflowRun from '../helpers/get-batch-operation-workflow-run';
import startBatchOperation from '../helpers/start-batch-operation';

import {
  type BuildBatchActionPayloadParams,
  type StartBatchActionResponse,
  type UseStartBatchActionParams,
} from './use-start-batch-action.types';

export default function useStartBatchAction({
  cluster,
}: UseStartBatchActionParams) {
  const queryClient = useQueryClient();
  const { data: isBatchApiEnabled, isError: isFlagError } = useConfigValue(
    'BATCH_OPERATIONS_API_ENABLED'
  );

  // Track the deferred-invalidation timer so it is cleared on unmount and never
  // fires against a torn-down view (prevents cross-test bleed in tests).
  const invalidateTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);
  useEffect(() => () => clearTimeout(invalidateTimeoutRef.current), []);

  return useMutation<
    StartBatchActionResponse,
    RequestError,
    BuildBatchActionPayloadParams
  >({
    mutationFn: async (input) => {
      if (isBatchApiEnabled === undefined) {
        throw new Error(
          isFlagError
            ? BATCH_OPERATIONS_FLAG_ERROR
            : BATCH_OPERATIONS_FLAG_LOADING_ERROR
        );
      }

      if (isBatchApiEnabled) {
        const { batchId } = await startBatchOperation({ ...input, cluster });
        return getBatchOperationWorkflowRun({
          domain: input.domain,
          cluster,
          batchId,
        });
      }

      const batchParams = buildBatchActionPayload(input);
      return request(
        `/api/domains/${encodeURIComponent(BATCH_ACTION_BATCHER_DOMAIN)}/${encodeURIComponent(cluster)}/workflows/start`,
        {
          method: 'POST',
          body: JSON.stringify({
            workflowType: { name: BATCH_ACTION_WORKFLOW_TYPE },
            taskList: { name: BATCH_ACTION_TASK_LIST },
            // The batcher workflow signature is `(ctx, params BatchParams)` — a
            // single struct. We pass it as a one-element top-level array so
            // processWorkflowInput's GO branch (input.map(JSON.stringify).join(' '))
            // emits exactly '{...batchParams}'.
            input: [batchParams],
            workerSDKLanguage: 'GO',
            executionStartToCloseTimeoutSeconds:
              BATCH_ACTION_EXECUTION_TIMEOUT_SECONDS,
            // Tag the batcher workflow with the target domain so batch actions
            // can be searched/filtered by the domain they operate on. Uses the
            // same search attribute the list query filters on.
            searchAttributes: {
              [BATCH_ACTION_DOMAIN_SEARCH_ATTRIBUTE]: input.domain,
            },
          }),
        }
      ).then((res): Promise<StartBatchActionResponse> => res.json());
    },
    onSuccess: () => {
      // A freshly-started batcher workflow isn't visible in the list query
      // immediately (visibility propagation lag), so delay the invalidation.
      invalidateTimeoutRef.current = setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['listBatchActions'] });
      }, BATCH_ACTION_LIST_INVALIDATE_TIMEOUT_MS);
    },
  });
}

'use client';

import { useCallback, useEffect, useState } from 'react';

import { DURATION, useSnackbar } from 'baseui/snackbar';
import { useRouter } from 'next/navigation';
import { MdCheckCircle, MdErrorOutline } from 'react-icons/md';

import { overrides } from '../domain-batch-actions.styles';

import useBatchOperationRun from './use-batch-operation-run';
import { type BatchOperationRun } from './use-batch-operation-run.types';
import {
  type ConfirmBatchActionHandler,
  type UseConfirmBatchActionParams,
} from './use-confirm-batch-action.types';
import useStartBatchAction from './use-start-batch-action';

export default function useConfirmBatchAction({
  domain,
  cluster,
  onSuccess,
}: UseConfirmBatchActionParams): {
  handleConfirm: ConfirmBatchActionHandler;
  isPending: boolean;
} {
  const { enqueue, dequeue } = useSnackbar();
  const router = useRouter();
  const [startedBatchId, setStartedBatchId] = useState<string | undefined>(
    undefined
  );
  const { mutate: startBatchAction, isPending: isStarting } =
    useStartBatchAction({ cluster });
  const batchRun = useBatchOperationRun({
    domain,
    cluster,
    batchId: startedBatchId,
  });

  const openBatchActions = useCallback(
    (run: BatchOperationRun | undefined) => {
      onSuccess?.();
      const batchActionsPath = `/domains/${encodeURIComponent(domain)}/${encodeURIComponent(cluster)}/batch-actions`;
      router.push(
        run?.runId
          ? `${batchActionsPath}?baid=${encodeURIComponent(run.runId)}&bawid=${encodeURIComponent(run.workflowId)}`
          : batchActionsPath
      );
      enqueue(
        {
          message: run?.runId
            ? 'Batch action started'
            : 'Batch action started. It will appear in the list shortly.',
          startEnhancer: MdCheckCircle,
        },
        DURATION.short
      );
    },
    [domain, cluster, onSuccess, router, enqueue]
  );

  // A BatchAPI start has no run ID yet. Once the lookup settles, open the
  // batch, or the list when its run ID could not be read.
  useEffect(() => {
    if (startedBatchId === undefined || batchRun.isPending) {
      return;
    }

    setStartedBatchId(undefined);
    openBatchActions(batchRun.data);
  }, [startedBatchId, batchRun.isPending, batchRun.data, openBatchActions]);

  const handleConfirm: ConfirmBatchActionHandler = (input) => {
    startBatchAction(
      { domain, ...input },
      {
        onSuccess: (result) => {
          if ('batchId' in result) {
            setStartedBatchId(result.batchId);
            return;
          }

          openBatchActions(result);
        },
        onError: (err) => {
          enqueue(
            {
              message: err.message || 'Failed to start batch action',
              startEnhancer: MdErrorOutline,
              overrides: overrides.errorSnackbar,
              actionMessage: 'OK',
              actionOnClick: () => dequeue(),
            },
            DURATION.short
          );
        },
      }
    );
  };

  return {
    handleConfirm,
    isPending: isStarting || startedBatchId !== undefined,
  };
}

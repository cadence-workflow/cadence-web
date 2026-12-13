import { renderHook, waitFor } from '@/test-utils/rtl';

import {
  type BatchOperationsFlagState,
  createBatchOperationsFlagWatcher,
  getBatchOperationsFlagEndpointMock,
} from '../__fixtures__/batch-operations-flag';
import useBatchOperationId from '../use-batch-operation-id';

describe(useBatchOperationId.name, () => {
  it('returns the batch id of a batch started through the BatchAPI', async () => {
    const { result, waitForFlag } = setup({
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    await waitForFlag();
    await waitFor(() => {
      expect(result.current).toEqual({
        batchId: 'batch-1',
        isFlagLoading: false,
        isFlagError: false,
      });
    });
  });

  it('keeps colons that are part of the batch id', async () => {
    const { result, waitForFlag } = setup({
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch:1',
    });

    await waitForFlag();
    await waitFor(() => {
      expect(result.current.batchId).toBe('batch:1');
    });
  });

  it('returns undefined when the BatchAPI is not enabled', async () => {
    const { result, waitForFlag } = setup({
      flagState: 'disabled',
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    await waitForFlag();
    await waitFor(() => {
      expect(result.current.isFlagLoading).toBe(false);
    });
    expect(result.current.batchId).toBeUndefined();
  });

  it('reports the flag as loading for a BatchAPI batch while the config loads', () => {
    const { result } = setup({
      flagState: 'loading',
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    expect(result.current).toEqual({
      batchId: undefined,
      isFlagLoading: true,
      isFlagError: false,
    });
  });

  it('reports the flag as failed for a BatchAPI batch when the config fails to load', async () => {
    const { result, waitForFlag } = setup({
      flagState: 'error',
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    await waitForFlag();
    await waitFor(() => {
      expect(result.current).toEqual({
        batchId: undefined,
        isFlagLoading: false,
        isFlagError: true,
      });
    });
  });

  it('does not wait for the config for a batch started before the BatchAPI', () => {
    const { result } = setup({
      flagState: 'loading',
      workflowId: 'f3b1c9d2-mock-workflow-id',
    });

    expect(result.current).toEqual({
      batchId: undefined,
      isFlagLoading: false,
      isFlagError: false,
    });
  });

  it('returns undefined for a batch of another domain', async () => {
    const { result, waitForFlag } = setup({
      workflowId: 'cadence-sys-batch-operation:other-domain:batch-1',
    });

    await waitForFlag();
    expect(result.current.batchId).toBeUndefined();
  });

  it('returns undefined when the workflow id has no batch id', async () => {
    const { result, waitForFlag } = setup({
      workflowId: 'cadence-sys-batch-operation:mock-domain:',
    });

    await waitForFlag();
    await waitFor(() => {
      expect(result.current.isFlagLoading).toBe(false);
    });
    expect(result.current.batchId).toBeUndefined();
  });
});

function setup({
  workflowId,
  flagState = 'enabled',
}: {
  workflowId: string;
  flagState?: BatchOperationsFlagState;
}) {
  const { FlagWatcher, waitForFlag } = createBatchOperationsFlagWatcher();

  const utils = renderHook(
    () => useBatchOperationId({ domain: 'mock-domain', workflowId }),
    { endpointsMocks: [getBatchOperationsFlagEndpointMock(flagState)] },
    { wrapper: FlagWatcher }
  );

  return { ...utils, waitForFlag };
}

import { QueryClient } from '@tanstack/react-query';
import { HttpResponse, type HttpResponseResolver } from 'msw';

import { act, renderHook, waitFor } from '@/test-utils/rtl';

import {
  type BatchOperationsFlagState,
  createBatchOperationsFlagWatcher,
  getBatchOperationsFlagEndpointMock,
} from '../__fixtures__/batch-operations-flag';
import useStartBatchAction from '../use-start-batch-action';
import { type BuildBatchActionPayloadParams } from '../use-start-batch-action.types';

describe(useStartBatchAction.name, () => {
  it('posts to the cadence-batcher start route with the wrapped BatchParams payload', async () => {
    const { result, getLatestRequest, waitForFlag } = setup();
    await waitForFlag();

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
      batchType: 'terminate',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const req = getLatestRequest();
    expect(req.url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/start'
    );
    expect(req.body).toEqual({
      workflowType: { name: 'cadence-sys-batch-workflow-v2' },
      taskList: { name: 'cadence-sys-batcher-tasklist' },
      // Single-element top-level array so the GO branch of processWorkflowInput
      // emits exactly the BatchParams JSON object.
      input: [
        {
          DomainName: 'cadence-samples',
          Query: 'WorkflowType="foo"',
          Reason: 'cleanup',
          BatchType: 'terminate',
          RPS: 50,
        },
      ],
      workerSDKLanguage: 'GO',
      executionStartToCloseTimeoutSeconds: 20 * 365 * 24 * 60 * 60,
      searchAttributes: { CustomDomain: 'cadence-samples' },
    });
    expect(result.current.data).toEqual({
      workflowId: 'wf-1',
      runId: 'run-1',
    });
  });

  it('starts the batch through the BatchAPI when it is enabled', async () => {
    const { result, getLatestRequest, waitForFlag } = setup({
      flagState: 'enabled',
    });
    await waitForFlag();

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
      batchType: 'terminate',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const req = getLatestRequest();
    expect(req.url).toBe(
      '/api/domains/cadence-samples/cluster0/batch-operations'
    );
    expect(req.body).toEqual({
      batchType: 'terminate',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
    });
    expect(result.current.data).toEqual({ batchId: 'batch-1' });
  });

  it('sends the signal params through the BatchAPI for a signal batch', async () => {
    const { result, getLatestRequest, waitForFlag } = setup({
      flagState: 'enabled',
    });
    await waitForFlag();

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'notify',
      rps: 50,
      batchType: 'signal',
      signalParams: { signalName: 'approve', signalInput: '"yes"' },
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLatestRequest().body).toEqual({
      batchType: 'signal',
      query: 'WorkflowType="foo"',
      reason: 'notify',
      rps: 50,
      signalParams: { signalName: 'approve', signalInput: '"yes"' },
    });
  });

  it('refuses to start while the BatchAPI flag is loading', async () => {
    const { result, getLatestRequest } = setup({ flagState: 'loading' });

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
      batchType: 'terminate',
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe(
      'Batch action settings are still loading. Try again in a moment.'
    );
    expect(getLatestRequest().url).toBe('');
  });

  it('starts the batcher workflow directly when the BatchAPI is not enabled', async () => {
    const { result, getLatestRequest, waitForFlag } = setup({
      flagState: 'disabled',
    });
    await waitForFlag();

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
      batchType: 'terminate',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLatestRequest().url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/start'
    );
  });

  it('refuses to start when the BatchAPI flag fails to load', async () => {
    const { result, getLatestRequest, waitForFlag } = setup({
      flagState: 'error',
    });
    await waitForFlag();

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
      batchType: 'terminate',
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe(
      'Batch action settings could not be loaded. Refresh the page and try again.'
    );
    expect(getLatestRequest().url).toBe('');
  });

  it('surfaces errors from the start route', async () => {
    const { result, waitForFlag } = setup({ error: true });
    await waitForFlag();

    result.current.mutate({
      domain: 'cadence-samples',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 50,
      batchType: 'terminate',
    } satisfies BuildBatchActionPayloadParams);

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error?.message).toBe('Failed to start');
  });

  it('invalidates listBatchActions queries on success after the delay', async () => {
    jest.useFakeTimers();
    try {
      const invalidateQueriesSpy = jest.spyOn(
        QueryClient.prototype,
        'invalidateQueries'
      );

      const { result, waitForFlag } = setup();
      await waitForFlag();

      await act(async () => {
        await result.current.mutateAsync({
          domain: 'cadence-samples',
          query: 'WorkflowType="foo"',
          reason: 'cleanup',
          rps: 50,
          batchType: 'terminate',
        });
      });

      expect(invalidateQueriesSpy).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(invalidateQueriesSpy).toHaveBeenCalledWith(
        expect.objectContaining({ queryKey: ['listBatchActions'] })
      );
    } finally {
      jest.useRealTimers();
    }
  });
});

function setup({
  error = false,
  flagState = 'disabled',
}: {
  error?: boolean;
  flagState?: BatchOperationsFlagState;
} = {}) {
  let latestRequest: { url: string; body: unknown } = { url: '', body: null };

  const getStartResolver =
    (response: unknown): HttpResponseResolver =>
    async ({ request }) => {
      const text = await request.text();
      latestRequest = {
        url: new URL(request.url).pathname,
        body: text ? JSON.parse(text) : null,
      };

      if (error) {
        return HttpResponse.json(
          { message: 'Failed to start' },
          { status: 500 }
        );
      }

      return HttpResponse.json(response as Record<string, unknown>);
    };

  const { FlagWatcher, waitForFlag } = createBatchOperationsFlagWatcher();

  const utils = renderHook(
    () => useStartBatchAction({ cluster: 'cluster0' }),
    {
      endpointsMocks: [
        getBatchOperationsFlagEndpointMock(flagState),
        {
          path: '/api/domains/:domain/:cluster/workflows/start',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver: getStartResolver({
            workflowId: 'wf-1',
            runId: 'run-1',
          }),
        },
        {
          path: '/api/domains/:domain/:cluster/batch-operations',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver: getStartResolver({ batchId: 'batch-1' }),
        },
      ],
    },
    { wrapper: FlagWatcher }
  );

  return {
    ...utils,
    waitForFlag,
    getLatestRequest: () => latestRequest,
  };
}

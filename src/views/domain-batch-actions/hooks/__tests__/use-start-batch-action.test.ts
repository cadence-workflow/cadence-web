import { QueryClient } from '@tanstack/react-query';
import { HttpResponse, type HttpResponseResolver } from 'msw';

import { act, renderHook, waitFor } from '@/test-utils/rtl';

import useConfigValue from '@/hooks/use-config-value/use-config-value';

import useStartBatchAction from '../use-start-batch-action';
import { type BuildBatchActionPayloadParams } from '../use-start-batch-action.types';

jest.mock('@/hooks/use-config-value/use-config-value');
const mockUseConfigValue = jest.mocked(useConfigValue);

describe(useStartBatchAction.name, () => {
  it('posts to the cadence-batcher start route with the wrapped BatchParams payload', async () => {
    const { result, getLatestRequest } = setup();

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

  it('starts the batch through the BatchAPI and reads its run ID when it is enabled', async () => {
    const { result, getLatestRequest, getDescribeUrls } = setup({
      isBatchApiEnabled: true,
    });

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
    expect(getDescribeUrls()).toEqual([
      '/api/domains/cadence-batcher/cluster0/workflows/cadence-sys-batch-operation%3Acadence-samples%3Abatch-1',
    ]);
    expect(result.current.data).toEqual({
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
      runId: 'run-1',
    });
  });

  it('sends the signal params through the BatchAPI for a signal batch', async () => {
    const { result, getLatestRequest } = setup({ isBatchApiEnabled: true });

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

  it('retries reading the run ID when the batch is not visible yet', async () => {
    const { result, getDescribeUrls } = setup({
      isBatchApiEnabled: true,
      failedDescribeCalls: 1,
    });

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

    expect(getDescribeUrls()).toHaveLength(2);
    expect(result.current.data?.runId).toBe('run-1');
  });

  it('succeeds without a run ID when the batch stays not found', async () => {
    const { result, getDescribeUrls } = setup({
      isBatchApiEnabled: true,
      failedDescribeCalls: 3,
    });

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

    expect(getDescribeUrls()).toHaveLength(3);
    expect(result.current.data).toEqual({
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });
  });

  it('stops reading the run ID after an error other than not found', async () => {
    const { result, getDescribeUrls } = setup({
      isBatchApiEnabled: true,
      failedDescribeCalls: 3,
      failedDescribeStatus: 403,
    });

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

    expect(getDescribeUrls()).toHaveLength(1);
    expect(result.current.data?.runId).toBeUndefined();
  });

  it('refuses to start while the BatchAPI flag is loading', async () => {
    const { result, getLatestRequest } = setup({ isConfigLoading: true });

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
    const { result, getLatestRequest } = setup({ isBatchApiEnabled: false });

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
    const { result, getLatestRequest } = setup({ isConfigError: true });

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
    const { result } = setup({ error: true });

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

      const { result } = setup();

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
  isBatchApiEnabled = false,
  isConfigLoading = false,
  isConfigError = false,
  failedDescribeCalls = 0,
  failedDescribeStatus = 404,
}: {
  error?: boolean;
  isBatchApiEnabled?: boolean;
  isConfigLoading?: boolean;
  isConfigError?: boolean;
  failedDescribeCalls?: number;
  failedDescribeStatus?: number;
} = {}) {
  mockUseConfigValue.mockReturnValue({
    data: isConfigLoading || isConfigError ? undefined : isBatchApiEnabled,
    isError: isConfigError,
  } as ReturnType<typeof useConfigValue>);

  let latestRequest: { url: string; body: unknown } = { url: '', body: null };
  const describeUrls: Array<string> = [];

  const startResolver: HttpResponseResolver = async ({ request }) => {
    const text = await request.text();
    latestRequest = {
      url: new URL(request.url).pathname,
      body: text ? JSON.parse(text) : null,
    };

    if (error) {
      return HttpResponse.json({ message: 'Failed to start' }, { status: 500 });
    }

    return HttpResponse.json(
      isBatchApiEnabled
        ? { batchId: 'batch-1' }
        : { workflowId: 'wf-1', runId: 'run-1' }
    );
  };

  const utils = renderHook(() => useStartBatchAction({ cluster: 'cluster0' }), {
    endpointsMocks: [
      {
        path: '/api/domains/:domain/:cluster/workflows/start',
        httpMethod: 'POST',
        mockOnce: false,
        httpResolver: startResolver,
      },
      {
        path: '/api/domains/:domain/:cluster/batch-operations',
        httpMethod: 'POST',
        mockOnce: false,
        httpResolver: startResolver,
      },
      {
        path: '/api/domains/:domain/:cluster/workflows/:workflowId',
        httpMethod: 'GET',
        mockOnce: false,
        httpResolver: ({ request }) => {
          describeUrls.push(new URL(request.url).pathname);

          if (describeUrls.length <= failedDescribeCalls) {
            return HttpResponse.json(
              { message: 'Workflow not found' },
              { status: failedDescribeStatus }
            );
          }

          return HttpResponse.json({
            workflowExecutionInfo: {
              workflowExecution: {
                workflowId:
                  'cadence-sys-batch-operation:cadence-samples:batch-1',
                runId: 'run-1',
              },
            },
          });
        },
      },
    ],
  });

  return {
    ...utils,
    getLatestRequest: () => latestRequest,
    getDescribeUrls: () => describeUrls,
  };
}

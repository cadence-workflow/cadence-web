import { HttpResponse } from 'msw';

import { renderHook, waitFor } from '@/test-utils/rtl';

import useBatchOperationRun from '../use-batch-operation-run';

describe(useBatchOperationRun.name, () => {
  it('reads the run ID of the batch workflow in the batcher domain', async () => {
    const { result, getDescribeUrls } = setup();

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getDescribeUrls()).toEqual([
      '/api/domains/cadence-batcher/cluster0/workflows/cadence-sys-batch-operation%3Acadence-samples%3Abatch-1',
    ]);
    expect(result.current.data).toEqual({
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
      runId: 'run-1',
    });
  });

  it('does not look anything up before the batch has an ID', () => {
    const { result, getDescribeUrls } = setup({ withBatchId: false });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getDescribeUrls()).toEqual([]);
  });

  it('returns no run ID when the described workflow has none', async () => {
    const { result } = setup({ withRunId: false });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.runId).toBeUndefined();
  });

  it('retries when the batch workflow is not visible yet', async () => {
    const { result, getDescribeUrls } = setup({ failedDescribeCalls: 1 });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getDescribeUrls()).toHaveLength(2);
    expect(result.current.data?.runId).toBe('run-1');
  });

  it('gives up after three attempts when the batch workflow stays not found', async () => {
    const { result, getDescribeUrls } = setup({ failedDescribeCalls: 3 });

    await waitFor(
      () => {
        expect(result.current.isError).toBe(true);
      },
      { timeout: 3000 }
    );

    expect(getDescribeUrls()).toHaveLength(3);
  });

  it('does not retry an error other than not found', async () => {
    const { result, getDescribeUrls } = setup({
      failedDescribeCalls: 3,
      failedDescribeStatus: 403,
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(getDescribeUrls()).toHaveLength(1);
  });
});

function setup({
  withBatchId = true,
  withRunId = true,
  failedDescribeCalls = 0,
  failedDescribeStatus = 404,
}: {
  withBatchId?: boolean;
  withRunId?: boolean;
  failedDescribeCalls?: number;
  failedDescribeStatus?: number;
} = {}) {
  const describeUrls: Array<string> = [];

  const utils = renderHook(
    () =>
      useBatchOperationRun({
        domain: 'cadence-samples',
        cluster: 'cluster0',
        batchId: withBatchId ? 'batch-1' : undefined,
      }),
    {
      endpointsMocks: [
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
                  runId: withRunId ? 'run-1' : undefined,
                },
              },
            });
          },
        },
      ],
    }
  );

  return { ...utils, getDescribeUrls: () => describeUrls };
}

import { QueryClient } from '@tanstack/react-query';
import { DURATION } from 'baseui/snackbar';
import { HttpResponse, type HttpResponseResolver } from 'msw';

import { act, renderHook, waitFor } from '@/test-utils/rtl';

import useConfigValue from '@/hooks/use-config-value/use-config-value';

import {
  BATCH_ACTION_LIST_INVALIDATE_TIMEOUT_MS,
  BATCH_ACTION_STOP_REASON,
} from '../../domain-batch-actions.constants';
import { overrides } from '../../domain-batch-actions.styles';
import useTerminateBatchAction from '../use-terminate-batch-action';

jest.mock('@/hooks/use-config-value/use-config-value');
const mockUseConfigValue = jest.mocked(useConfigValue);

const mockEnqueue = jest.fn();
const mockDequeue = jest.fn();
jest.mock('baseui/snackbar', () => ({
  ...jest.requireActual('baseui/snackbar'),
  useSnackbar: () => ({
    enqueue: mockEnqueue,
    dequeue: mockDequeue,
  }),
}));

const invalidateQueriesSpy = jest.spyOn(
  QueryClient.prototype,
  'invalidateQueries'
);

describe(useTerminateBatchAction.name, () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('terminates the batcher workflow', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({ onSuccess });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    const req = getLatestRequest();
    expect(req.url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/batch-1/run-1/terminate'
    );
  });

  it('stops the batch through the BatchAPI when it is enabled', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isBatchApiEnabled: true,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    const req = getLatestRequest();
    expect(req.url).toBe(
      '/api/domains/cadence-samples/cluster0/batch-operations/batch-1/stop'
    );
    expect(req.body).toEqual({ reason: BATCH_ACTION_STOP_REASON });
  });

  it('terminates the batcher workflow when the batch was started before the BatchAPI', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isBatchApiEnabled: true,
    });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    expect(getLatestRequest().url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/batch-1/run-1/terminate'
    );
  });

  it('terminates the batcher workflow when the BatchAPI is not enabled', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isBatchApiEnabled: false,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    expect(getLatestRequest().url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/cadence-sys-batch-operation%3Acadence-samples%3Abatch-1/run-1/terminate'
    );
  });

  it('refuses to stop a BatchAPI batch while the flag is loading', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isConfigLoading: true,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message:
            'Batch action settings are still loading. Try again in a moment.',
        }),
        expect.anything()
      );
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(getLatestRequest().url).toBe('');
  });

  it('refuses to stop a BatchAPI batch when the flag fails to load', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isConfigError: true,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message:
            'Batch action settings could not be loaded. Refresh the page and try again.',
        }),
        expect.anything()
      );
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(getLatestRequest().url).toBe('');
  });

  it('shows a success snackbar and invalidates the list after a delay', async () => {
    jest.useFakeTimers();
    const { result } = setup({});

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Batch action aborted' }),
        DURATION.short
      );
    });

    // Loading stays up and the list is not yet invalidated during the delay.
    expect(result.current.isTerminating).toBe(true);
    expect(invalidateQueriesSpy).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(BATCH_ACTION_LIST_INVALIDATE_TIMEOUT_MS);
    });

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['listBatchActions'],
    });
    await waitFor(() => {
      expect(result.current.isTerminating).toBe(false);
    });
  });

  it('shows an error snackbar on failure', async () => {
    const onSuccess = jest.fn();
    const { result } = setup({ onSuccess, error: true });

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to terminate',
          overrides: overrides.errorSnackbar,
        }),
        DURATION.short
      );
    });
    expect(onSuccess).not.toHaveBeenCalled();
    expect(invalidateQueriesSpy).not.toHaveBeenCalled();
  });

  it('clears the pending invalidate timer on unmount', async () => {
    jest.useFakeTimers();
    const { result, unmount } = setup({});

    act(() => {
      result.current.terminate('run-1');
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalled();
    });

    unmount();
    act(() => {
      jest.advanceTimersByTime(BATCH_ACTION_LIST_INVALIDATE_TIMEOUT_MS);
    });

    expect(invalidateQueriesSpy).not.toHaveBeenCalled();
  });
});

function setup({
  onSuccess,
  error = false,
  isBatchApiEnabled = false,
  isConfigLoading = false,
  isConfigError = false,
  workflowId = 'batch-1',
}: {
  onSuccess?: () => void;
  error?: boolean;
  isBatchApiEnabled?: boolean;
  isConfigLoading?: boolean;
  isConfigError?: boolean;
  workflowId?: string;
}) {
  mockUseConfigValue.mockReturnValue({
    data: isConfigLoading || isConfigError ? undefined : isBatchApiEnabled,
    isError: isConfigError,
  } as ReturnType<typeof useConfigValue>);

  let latestRequest: { url: string; body: unknown } = { url: '', body: null };

  const httpResolver: HttpResponseResolver = async ({ request }) => {
    const text = await request.text();
    latestRequest = {
      url: new URL(request.url).pathname,
      body: text ? JSON.parse(text) : null,
    };

    if (error) {
      return HttpResponse.json(
        { message: 'Failed to terminate' },
        { status: 500 }
      );
    }

    return HttpResponse.json({});
  };

  const utils = renderHook(
    () =>
      useTerminateBatchAction({
        domain: 'cadence-samples',
        cluster: 'cluster0',
        workflowId,
        onSuccess,
      }),
    {
      endpointsMocks: [
        {
          path: '/api/domains/:domain/:cluster/workflows/:workflowId/:runId/terminate',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver,
        },
        {
          path: '/api/domains/:domain/:cluster/batch-operations/:batchId/stop',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver,
        },
      ],
    }
  );

  return { ...utils, getLatestRequest: () => latestRequest };
}

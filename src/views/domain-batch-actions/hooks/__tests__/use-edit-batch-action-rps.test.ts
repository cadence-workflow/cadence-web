import { DURATION } from 'baseui/snackbar';
import { HttpResponse, type HttpResponseResolver } from 'msw';

import { act, renderHook, waitFor } from '@/test-utils/rtl';

import useConfigValue from '@/hooks/use-config-value/use-config-value';

import { overrides } from '../../domain-batch-actions.styles';
import useEditBatchActionRps from '../use-edit-batch-action-rps';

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

const mockInvalidateQueries = jest.fn();
jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQueryClient: () => ({
    invalidateQueries: mockInvalidateQueries,
  }),
}));

describe(useEditBatchActionRps.name, () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('signals the batcher workflow with the RPS payload', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({ onSuccess });

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    const req = getLatestRequest();
    expect(req.url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/batch-1/run-1/signal'
    );
    expect(req.body).toEqual({
      signalName: 'cadence-sys-batch-tune-signal',
      signalInput: '{"RPS":250}',
    });
  });

  it('updates the batch through the BatchAPI when it is enabled', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isBatchApiEnabled: true,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    const req = getLatestRequest();
    expect(req.url).toBe(
      '/api/domains/cadence-samples/cluster0/batch-operations/batch-1/update'
    );
    expect(req.body).toEqual({ rps: 250 });
  });

  it('signals the batcher workflow when the batch was started before the BatchAPI', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isBatchApiEnabled: true,
    });

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    expect(getLatestRequest().url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/batch-1/run-1/signal'
    );
  });

  it('signals the batcher workflow when the BatchAPI is not enabled', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isBatchApiEnabled: false,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });

    expect(getLatestRequest().url).toBe(
      '/api/domains/cadence-batcher/cluster0/workflows/cadence-sys-batch-operation%3Acadence-samples%3Abatch-1/run-1/signal'
    );
  });

  it('refuses to update a BatchAPI batch while the flag is loading', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isConfigLoading: true,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message:
            'Batch action settings are still loading. Try again in a moment.',
        }),
        DURATION.short
      );
    });

    expect(onSuccess).not.toHaveBeenCalled();
    expect(getLatestRequest().url).toBe('');
  });

  it('refuses to update a BatchAPI batch when the flag fails to load', async () => {
    const onSuccess = jest.fn();
    const { result, getLatestRequest } = setup({
      onSuccess,
      isConfigError: true,
      workflowId: 'cadence-sys-batch-operation:cadence-samples:batch-1',
    });

    act(() => {
      result.current.editRps(250);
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

  it('invalidates the describe query and shows a success snackbar', async () => {
    const { result } = setup({});

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'RPS updated' }),
        DURATION.short
      );
    });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: [
        'describeBatchAction',
        {
          domain: 'cadence-samples',
          cluster: 'cluster0',
          workflowId: 'batch-1',
          runId: 'run-1',
        },
      ],
    });
  });

  it('shows an error snackbar on failure', async () => {
    const onSuccess = jest.fn();
    const { result } = setup({ onSuccess, error: true });

    act(() => {
      result.current.editRps(250);
    });

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to signal',
          overrides: overrides.errorSnackbar,
        }),
        DURATION.short
      );
    });
    expect(onSuccess).not.toHaveBeenCalled();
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
        { message: 'Failed to signal' },
        { status: 500 }
      );
    }

    return HttpResponse.json({});
  };

  const utils = renderHook(
    () =>
      useEditBatchActionRps({
        domain: 'cadence-samples',
        cluster: 'cluster0',
        workflowId,
        runId: 'run-1',
        onSuccess,
      }),
    {
      endpointsMocks: [
        {
          path: '/api/domains/:domain/:cluster/workflows/:workflowId/:runId/signal',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver,
        },
        {
          path: '/api/domains/:domain/:cluster/batch-operations/:batchId/update',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver,
        },
      ],
    }
  );

  return { ...utils, getLatestRequest: () => latestRequest };
}

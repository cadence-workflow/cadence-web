import { DURATION } from 'baseui/snackbar';
import { delay, HttpResponse } from 'msw';

import { act, renderHook, waitFor } from '@/test-utils/rtl';

import { overrides } from '../../domain-batch-actions.styles';
import {
  type BatchOperationsFlagState,
  createBatchOperationsFlagWatcher,
  getBatchOperationsFlagEndpointMock,
} from '../__fixtures__/batch-operations-flag';
import useConfirmBatchAction from '../use-confirm-batch-action';

const mockEnqueue = jest.fn();
const mockDequeue = jest.fn();
jest.mock('baseui/snackbar', () => ({
  ...jest.requireActual('baseui/snackbar'),
  useSnackbar: () => ({
    enqueue: mockEnqueue,
    dequeue: mockDequeue,
  }),
}));

const mockRouterPush = jest.fn();
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: () => ({
    push: mockRouterPush,
  }),
}));

const BATCH_LIST_PATH = '/domains/cadence-samples/cluster0/batch-actions';

describe(useConfirmBatchAction.name, () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('when the BatchAPI is not enabled', () => {
    it('starts the batch action, calls onSuccess, redirects, and shows a success snackbar', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag } = setup({ onSuccess });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
      expect(mockRouterPush).toHaveBeenCalledWith(
        `${BATCH_LIST_PATH}?baid=run-1&bawid=wf-1`
      );
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Batch action started' }),
        DURATION.short
      );
    });

    it('opens the batch list when the started batch has no run ID yet', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag } = setup({ onSuccess, withRunId: false });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
      expect(mockRouterPush).toHaveBeenCalledWith(BATCH_LIST_PATH);
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Batch action started. It will appear in the list shortly.',
        }),
        DURATION.short
      );
    });
  });

  describe('when the BatchAPI is enabled', () => {
    it('opens the batch once its run ID is known and starts it only once', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag, getStartCalls, getDescribeCalls } = setup({
        onSuccess,
        flagState: 'enabled',
      });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
      expect(mockRouterPush).toHaveBeenCalledWith(
        `${BATCH_LIST_PATH}?baid=run-1&bawid=cadence-sys-batch-operation%3Acadence-samples%3Abatch-1`
      );
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Batch action started' }),
        DURATION.short
      );
      expect(getStartCalls()).toBe(1);
      expect(getDescribeCalls()).toBe(1);
    });

    it('stays pending until the run ID lookup finishes', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag } = setup({
        onSuccess,
        flagState: 'enabled',
        describeDelayMs: 300,
      });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(() => {
        expect(result.current.isPending).toBe(true);
      });
      expect(onSuccess).not.toHaveBeenCalled();

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
      });
    });

    it('opens the batch list when the run ID is never found, without starting a second batch', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag, getStartCalls, getDescribeCalls } = setup({
        onSuccess,
        flagState: 'enabled',
        describeStatus: 404,
      });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(
        () => {
          expect(onSuccess).toHaveBeenCalled();
        },
        { timeout: 3000 }
      );
      expect(getDescribeCalls()).toBe(3);
      expect(getStartCalls()).toBe(1);
      expect(mockRouterPush).toHaveBeenCalledWith(BATCH_LIST_PATH);
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Batch action started. It will appear in the list shortly.',
        }),
        DURATION.short
      );
    });

    it('opens the batch list without retrying when the lookup fails for another reason', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag, getStartCalls, getDescribeCalls } = setup({
        onSuccess,
        flagState: 'enabled',
        describeStatus: 500,
      });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
      expect(getDescribeCalls()).toBe(1);
      expect(getStartCalls()).toBe(1);
      expect(mockRouterPush).toHaveBeenCalledWith(BATCH_LIST_PATH);
    });

    it('shows an error snackbar and does not call onSuccess when the start fails', async () => {
      const onSuccess = jest.fn();
      const { result, waitForFlag, getDescribeCalls } = setup({
        onSuccess,
        flagState: 'enabled',
        error: true,
      });
      await waitForFlag();

      confirm(result.current.handleConfirm);

      await waitFor(() => {
        expect(mockEnqueue).toHaveBeenCalledWith(
          expect.objectContaining({
            message: 'Failed to start',
            overrides: overrides.errorSnackbar,
          }),
          DURATION.short
        );
      });
      expect(onSuccess).not.toHaveBeenCalled();
      expect(mockRouterPush).not.toHaveBeenCalled();
      expect(getDescribeCalls()).toBe(0);
    });

    it('shows an error snackbar while the BatchAPI flag is still loading', async () => {
      const onSuccess = jest.fn();
      const { result, getStartCalls } = setup({
        onSuccess,
        flagState: 'loading',
      });

      confirm(result.current.handleConfirm);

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
      expect(getStartCalls()).toBe(0);
    });
  });

  it('shows an error snackbar and does not call onSuccess on failure', async () => {
    const onSuccess = jest.fn();
    const { result, waitForFlag } = setup({ onSuccess, error: true });
    await waitForFlag();

    confirm(result.current.handleConfirm);

    await waitFor(() => {
      expect(mockEnqueue).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to start',
          overrides: overrides.errorSnackbar,
        }),
        DURATION.short
      );
    });
    expect(onSuccess).not.toHaveBeenCalled();
  });
});

function confirm(
  handleConfirm: ReturnType<typeof useConfirmBatchAction>['handleConfirm']
) {
  act(() => {
    handleConfirm({
      batchType: 'terminate',
      query: 'WorkflowType="foo"',
      reason: 'cleanup',
      rps: 10,
    });
  });
}

function setup({
  onSuccess,
  error = false,
  withRunId = true,
  flagState = 'disabled',
  describeStatus = 200,
  describeDelayMs = 0,
}: {
  onSuccess?: () => void;
  error?: boolean;
  withRunId?: boolean;
  flagState?: BatchOperationsFlagState;
  describeStatus?: number;
  describeDelayMs?: number;
}) {
  let startCalls = 0;
  let describeCalls = 0;

  const startResolver = (response: Record<string, unknown>) => async () => {
    startCalls++;
    if (error) {
      return HttpResponse.json({ message: 'Failed to start' }, { status: 500 });
    }
    return HttpResponse.json(response);
  };

  const { FlagWatcher, waitForFlag } = createBatchOperationsFlagWatcher();

  const utils = renderHook(
    () =>
      useConfirmBatchAction({
        domain: 'cadence-samples',
        cluster: 'cluster0',
        onSuccess,
      }),
    {
      endpointsMocks: [
        getBatchOperationsFlagEndpointMock(flagState),
        {
          path: '/api/domains/:domain/:cluster/workflows/start',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver: startResolver(
            withRunId
              ? { workflowId: 'wf-1', runId: 'run-1' }
              : { workflowId: 'wf-1' }
          ),
        },
        {
          path: '/api/domains/:domain/:cluster/batch-operations',
          httpMethod: 'POST',
          mockOnce: false,
          httpResolver: startResolver({ batchId: 'batch-1' }),
        },
        {
          path: '/api/domains/:domain/:cluster/workflows/:workflowId',
          httpMethod: 'GET',
          mockOnce: false,
          httpResolver: async () => {
            describeCalls++;
            await delay(describeDelayMs);
            if (describeStatus !== 200) {
              return HttpResponse.json(
                { message: 'Describe failed' },
                { status: describeStatus }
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
    },
    { wrapper: FlagWatcher }
  );

  return {
    ...utils,
    waitForFlag,
    getStartCalls: () => startCalls,
    getDescribeCalls: () => describeCalls,
  };
}

import { renderHook } from '@/test-utils/rtl';

import useConfigValue from '@/hooks/use-config-value/use-config-value';

import useBatchOperationId from '../use-batch-operation-id';

jest.mock('@/hooks/use-config-value/use-config-value');
const mockUseConfigValue = jest.mocked(useConfigValue);

describe(useBatchOperationId.name, () => {
  it('returns the batch id of a batch started through the BatchAPI', () => {
    const { result } = setup({
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    expect(result.current).toEqual({
      batchId: 'batch-1',
      isFlagLoading: false,
      isFlagError: false,
    });
  });

  it('keeps colons that are part of the batch id', () => {
    const { result } = setup({
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch:1',
    });

    expect(result.current.batchId).toBe('batch:1');
  });

  it('returns undefined when the BatchAPI is not enabled', () => {
    const { result } = setup({
      isBatchApiEnabled: false,
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    expect(result.current.batchId).toBeUndefined();
  });

  it('reports the flag as loading for a BatchAPI batch while the config loads', () => {
    const { result } = setup({
      isConfigLoading: true,
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    expect(result.current).toEqual({
      batchId: undefined,
      isFlagLoading: true,
      isFlagError: false,
    });
  });

  it('reports the flag as failed for a BatchAPI batch when the config fails to load', () => {
    const { result } = setup({
      isConfigError: true,
      workflowId: 'cadence-sys-batch-operation:mock-domain:batch-1',
    });

    expect(result.current).toEqual({
      batchId: undefined,
      isFlagLoading: false,
      isFlagError: true,
    });
  });

  it('does not wait for the config for a batch started before the BatchAPI', () => {
    const { result } = setup({
      isConfigLoading: true,
      workflowId: 'f3b1c9d2-mock-workflow-id',
    });

    expect(result.current).toEqual({
      batchId: undefined,
      isFlagLoading: false,
      isFlagError: false,
    });
  });

  it('returns undefined for a batch of another domain', () => {
    const { result } = setup({
      workflowId: 'cadence-sys-batch-operation:other-domain:batch-1',
    });

    expect(result.current.batchId).toBeUndefined();
  });

  it('returns undefined when the workflow id has no batch id', () => {
    const { result } = setup({
      workflowId: 'cadence-sys-batch-operation:mock-domain:',
    });

    expect(result.current.batchId).toBeUndefined();
  });
});

function setup({
  workflowId,
  isBatchApiEnabled = true,
  isConfigLoading = false,
  isConfigError = false,
}: {
  workflowId: string;
  isBatchApiEnabled?: boolean;
  isConfigLoading?: boolean;
  isConfigError?: boolean;
}) {
  mockUseConfigValue.mockReturnValue({
    data: isConfigLoading || isConfigError ? undefined : isBatchApiEnabled,
    isError: isConfigError,
  } as ReturnType<typeof useConfigValue>);

  return renderHook(() =>
    useBatchOperationId({ domain: 'mock-domain', workflowId })
  );
}

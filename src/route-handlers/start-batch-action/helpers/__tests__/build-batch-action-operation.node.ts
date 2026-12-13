import { type StartBatchActionRequestBody } from '../../start-batch-action.types';
import buildBatchActionOperation from '../build-batch-action-operation';

const BASE_BODY = {
  query: "WorkflowType = 'demo-wf' AND CloseTime = missing",
  reason: 'cleanup',
  rps: 25,
} as const;

describe(buildBatchActionOperation.name, () => {
  it('builds a terminate operation', () => {
    const operation = setup({ ...BASE_BODY, batchType: 'terminate' });

    expect(operation).toEqual({ terminate: {} });
  });

  it('builds a cancel operation', () => {
    const operation = setup({ ...BASE_BODY, batchType: 'cancel' });

    expect(operation).toEqual({ cancel: {} });
  });

  it('builds a signal operation with its input as bytes', () => {
    const operation = setup({
      ...BASE_BODY,
      batchType: 'signal',
      signalParams: { signalName: 'mock-signal', signalInput: '{"a":1}' },
    });

    expect(operation).toEqual({
      signal: {
        signalName: 'mock-signal',
        input: { data: Buffer.from('{"a":1}') },
      },
    });
  });

  it('leaves the signal input undefined when none is given', () => {
    const operation = setup({
      ...BASE_BODY,
      batchType: 'signal',
      signalParams: { signalName: 'mock-signal' },
    });

    expect(operation).toEqual({
      signal: { signalName: 'mock-signal', input: undefined },
    });
  });
});

function setup(body: StartBatchActionRequestBody) {
  return buildBatchActionOperation(body);
}

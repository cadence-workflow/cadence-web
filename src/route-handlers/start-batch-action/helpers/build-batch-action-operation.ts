import { type BatchOperation__Input } from '@/__generated__/proto-ts/uber/cadence/api/v1/BatchOperation';

import { type StartBatchActionRequestBody } from '../start-batch-action.types';

export default function buildBatchActionOperation(
  body: StartBatchActionRequestBody
): BatchOperation__Input {
  switch (body.batchType) {
    case 'terminate':
      return { terminate: {} };
    case 'cancel':
      return { cancel: {} };
    case 'signal':
      return {
        signal: {
          signalName: body.signalParams.signalName,
          input: body.signalParams.signalInput
            ? { data: Buffer.from(body.signalParams.signalInput) }
            : undefined,
        },
      };
  }
}

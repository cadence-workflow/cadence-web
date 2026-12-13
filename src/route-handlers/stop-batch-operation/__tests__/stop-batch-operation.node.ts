import { NextRequest } from 'next/server';

import { GRPCError } from '@/utils/grpc/grpc-error';
import { mockGrpcClusterMethods } from '@/utils/route-handlers-middleware/middlewares/__mocks__/grpc-cluster-methods';

import { stopBatchOperation } from '../stop-batch-operation';
import { type Context } from '../stop-batch-operation.types';

describe(stopBatchOperation.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('stops the batch in the domain from the route and returns the response', async () => {
    const { res, mockStopBatchOperation } = await setup({
      requestBody: { reason: 'wrong query' },
    });

    expect(mockStopBatchOperation).toHaveBeenCalledWith({
      domain: 'mock-domain',
      batchId: 'mock-batch-id',
      reason: 'wrong query',
      identity: 'mock-user',
    });
    expect(await res.json()).toEqual({});
  });

  it('returns a 400 when the reason is missing', async () => {
    const { res, mockStopBatchOperation } = await setup({ requestBody: {} });

    expect(mockStopBatchOperation).not.toHaveBeenCalled();
    expect(res.status).toEqual(400);
    expect(await res.json()).toEqual(
      expect.objectContaining({
        message: 'Invalid values provided for stopping batch operation',
      })
    );
  });

  it('returns a 400 when the body is not valid JSON', async () => {
    const { res, mockStopBatchOperation } = await setup({
      rawBody: '{not json',
    });

    expect(mockStopBatchOperation).not.toHaveBeenCalled();
    expect(res.status).toEqual(400);
  });

  it('returns an error if something went wrong in the backend', async () => {
    const { res, mockStopBatchOperation } = await setup({
      requestBody: { reason: 'wrong query' },
      error: true,
    });

    expect(mockStopBatchOperation).toHaveBeenCalled();
    expect(res.status).toEqual(500);
    expect(await res.json()).toEqual(
      expect.objectContaining({ message: 'Could not stop batch operation' })
    );
  });
});

async function setup({
  requestBody,
  rawBody,
  error,
}: {
  requestBody?: Record<string, unknown>;
  rawBody?: string;
  error?: true;
}) {
  const mockStopBatchOperation = jest
    .spyOn(mockGrpcClusterMethods, 'stopBatchOperation')
    .mockImplementationOnce(async () => {
      if (error) {
        throw new GRPCError('Could not stop batch operation');
      }
      return {};
    });

  const res = await stopBatchOperation(
    new NextRequest('http://localhost', {
      method: 'POST',
      body: rawBody ?? JSON.stringify(requestBody),
    }),
    {
      params: {
        domain: 'mock-domain',
        cluster: 'mock-cluster',
        batchId: 'mock-batch-id',
      },
    },
    {
      grpcClusterMethods: mockGrpcClusterMethods,
      userInfo: { id: 'mock-user' },
    } as Context
  );

  return { res, mockStopBatchOperation };
}

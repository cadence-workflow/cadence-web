import { NextRequest } from 'next/server';

import { GRPCError } from '@/utils/grpc/grpc-error';
import { mockGrpcClusterMethods } from '@/utils/route-handlers-middleware/middlewares/__mocks__/grpc-cluster-methods';

import { updateBatchOperation } from '../update-batch-operation';
import { type Context } from '../update-batch-operation.types';

describe(updateBatchOperation.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('updates the batch in the domain from the route and returns the response', async () => {
    const { res, mockUpdateBatchOperation } = await setup({
      requestBody: { rps: 20, concurrency: 8 },
    });

    expect(mockUpdateBatchOperation).toHaveBeenCalledWith({
      domain: 'mock-domain',
      batchId: 'mock-batch-id',
      rps: 20,
      concurrency: 8,
      identity: 'mock-user',
    });
    expect(await res.json()).toEqual({});
  });

  it('leaves out the value that is not provided', async () => {
    const { mockUpdateBatchOperation } = await setup({
      requestBody: { rps: 20 },
    });

    expect(mockUpdateBatchOperation).toHaveBeenCalledWith(
      expect.objectContaining({ rps: 20, concurrency: undefined })
    );
  });

  it.each([
    ['neither rps nor concurrency is provided', {}],
    ['rps is out of range', { rps: 1000 }],
    ['concurrency is not positive', { concurrency: 0 }],
    ['concurrency is not an integer', { concurrency: 1.5 }],
  ])('returns a 400 when %s', async (_, requestBody) => {
    const { res, mockUpdateBatchOperation } = await setup({ requestBody });

    expect(mockUpdateBatchOperation).not.toHaveBeenCalled();
    expect(res.status).toEqual(400);
    expect(await res.json()).toEqual(
      expect.objectContaining({
        message: 'Invalid values provided for updating batch operation',
      })
    );
  });

  it('returns a 400 when the body is not valid JSON', async () => {
    const { res, mockUpdateBatchOperation } = await setup({
      rawBody: '{not json',
    });

    expect(mockUpdateBatchOperation).not.toHaveBeenCalled();
    expect(res.status).toEqual(400);
  });

  it('returns an error if something went wrong in the backend', async () => {
    const { res, mockUpdateBatchOperation } = await setup({
      requestBody: { rps: 20 },
      error: true,
    });

    expect(mockUpdateBatchOperation).toHaveBeenCalled();
    expect(res.status).toEqual(500);
    expect(await res.json()).toEqual(
      expect.objectContaining({ message: 'Could not update batch operation' })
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
  const mockUpdateBatchOperation = jest
    .spyOn(mockGrpcClusterMethods, 'updateBatchOperation')
    .mockImplementationOnce(async () => {
      if (error) {
        throw new GRPCError('Could not update batch operation');
      }
      return {};
    });

  const res = await updateBatchOperation(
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

  return { res, mockUpdateBatchOperation };
}

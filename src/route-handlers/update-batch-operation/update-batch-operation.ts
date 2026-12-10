import { type NextRequest, NextResponse } from 'next/server';

import { getHTTPStatusCode, isGRPCError } from '@/utils/grpc/grpc-error';
import logger, { type RouteHandlerErrorPayload } from '@/utils/logger';

import updateBatchOperationRequestBodySchema from './schemas/update-batch-operation-request-body-schema';
import {
  type Context,
  type RequestParams,
  type UpdateBatchOperationResponse,
} from './update-batch-operation.types';

export async function updateBatchOperation(
  request: NextRequest,
  requestParams: RequestParams,
  ctx: Context
) {
  const requestBody = await request.json().catch(() => ({}));
  const { data, error } =
    updateBatchOperationRequestBodySchema.safeParse(requestBody);

  if (error) {
    return NextResponse.json(
      {
        message: 'Invalid values provided for updating batch operation',
        validationErrors: error.issues,
      },
      { status: 400 }
    );
  }

  const params = requestParams.params;

  try {
    // An omitted rps or concurrency is sent as 0, which the server treats as no change
    const response = await ctx.grpcClusterMethods.updateBatchOperation({
      domain: params.domain,
      batchId: params.batchId,
      rps: data.rps,
      concurrency: data.concurrency,
      identity: ctx.userInfo?.id,
    });

    return NextResponse.json(response satisfies UpdateBatchOperationResponse);
  } catch (e) {
    logger.error<RouteHandlerErrorPayload>(
      { requestParams: params, error: e },
      'Error updating batch operation'
    );

    return NextResponse.json(
      {
        message: isGRPCError(e) ? e.message : 'Error updating batch operation',
        cause: e,
      },
      { status: getHTTPStatusCode(e) }
    );
  }
}

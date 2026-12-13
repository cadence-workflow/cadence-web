import { type NextRequest, NextResponse } from 'next/server';

import { getHTTPStatusCode, isGRPCError } from '@/utils/grpc/grpc-error';
import logger, { type RouteHandlerErrorPayload } from '@/utils/logger';

import stopBatchOperationRequestBodySchema from './schemas/stop-batch-operation-request-body-schema';
import {
  type Context,
  type RequestParams,
  type StopBatchOperationResponse,
} from './stop-batch-operation.types';

export async function stopBatchOperation(
  request: NextRequest,
  requestParams: RequestParams,
  ctx: Context
) {
  const requestBody = await request.json().catch(() => ({}));
  const { data, error } =
    stopBatchOperationRequestBodySchema.safeParse(requestBody);

  if (error) {
    return NextResponse.json(
      {
        message: 'Invalid values provided for stopping batch operation',
        validationErrors: error.issues,
      },
      { status: 400 }
    );
  }

  const params = requestParams.params;

  try {
    const response = await ctx.grpcClusterMethods.stopBatchOperation({
      domain: params.domain,
      batchId: params.batchId,
      reason: data.reason,
      identity: ctx.userInfo?.id,
    });

    return NextResponse.json(response satisfies StopBatchOperationResponse);
  } catch (e) {
    logger.error<RouteHandlerErrorPayload>(
      { requestParams: params, error: e },
      'Error stopping batch operation'
    );

    return NextResponse.json(
      {
        message: isGRPCError(e) ? e.message : 'Error stopping batch operation',
        cause: e,
      },
      { status: getHTTPStatusCode(e) }
    );
  }
}

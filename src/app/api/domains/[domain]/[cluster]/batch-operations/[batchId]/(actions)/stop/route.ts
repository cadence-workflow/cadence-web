import { type NextRequest } from 'next/server';

import { stopBatchOperation } from '@/route-handlers/stop-batch-operation/stop-batch-operation';
import { type RouteParams } from '@/route-handlers/stop-batch-operation/stop-batch-operation.types';
import { routeHandlerWithMiddlewares } from '@/utils/route-handlers-middleware';
import routeHandlersDefaultMiddlewares from '@/utils/route-handlers-middleware/config/route-handlers-default-middlewares.config';

export async function POST(
  request: NextRequest,
  options: { params: Promise<RouteParams> }
) {
  return routeHandlerWithMiddlewares(
    stopBatchOperation,
    request,
    options,
    routeHandlersDefaultMiddlewares
  );
}

import { type NextRequest } from 'next/server';

import { updateBatchOperation } from '@/route-handlers/update-batch-operation/update-batch-operation';
import { type RouteParams } from '@/route-handlers/update-batch-operation/update-batch-operation.types';
import { routeHandlerWithMiddlewares } from '@/utils/route-handlers-middleware';
import routeHandlersDefaultMiddlewares from '@/utils/route-handlers-middleware/config/route-handlers-default-middlewares.config';

export async function POST(
  request: NextRequest,
  options: { params: Promise<RouteParams> }
) {
  return routeHandlerWithMiddlewares(
    updateBatchOperation,
    request,
    options,
    routeHandlersDefaultMiddlewares
  );
}

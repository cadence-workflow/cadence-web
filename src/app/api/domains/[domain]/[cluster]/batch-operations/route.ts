import { type NextRequest } from 'next/server';

import { listBatchOperations } from '@/route-handlers/list-batch-operations/list-batch-operations';
import type { RouteParams } from '@/route-handlers/list-batch-operations/list-batch-operations.types';
import { startBatchAction } from '@/route-handlers/start-batch-action/start-batch-action';
import type { RouteParams as StartBatchActionRouteParams } from '@/route-handlers/start-batch-action/start-batch-action.types';
import { routeHandlerWithMiddlewares } from '@/utils/route-handlers-middleware';
import routeHandlersDefaultMiddlewares from '@/utils/route-handlers-middleware/config/route-handlers-default-middlewares.config';

export async function GET(
  request: NextRequest,
  options: { params: Promise<RouteParams> }
) {
  return routeHandlerWithMiddlewares(
    listBatchOperations,
    request,
    options,
    routeHandlersDefaultMiddlewares
  );
}

export async function POST(
  request: NextRequest,
  options: { params: Promise<StartBatchActionRouteParams> }
) {
  return routeHandlerWithMiddlewares(
    startBatchAction,
    request,
    options,
    routeHandlersDefaultMiddlewares
  );
}

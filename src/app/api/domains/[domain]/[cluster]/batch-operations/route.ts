import { type NextRequest } from 'next/server';

import { startBatchAction } from '@/route-handlers/start-batch-action/start-batch-action';
import type { RouteParams } from '@/route-handlers/start-batch-action/start-batch-action.types';
import { routeHandlerWithMiddlewares } from '@/utils/route-handlers-middleware';
import routeHandlersDefaultMiddlewares from '@/utils/route-handlers-middleware/config/route-handlers-default-middlewares.config';

export async function POST(
  request: NextRequest,
  options: { params: Promise<RouteParams> }
) {
  return routeHandlerWithMiddlewares(
    startBatchAction,
    request,
    options,
    routeHandlersDefaultMiddlewares
  );
}

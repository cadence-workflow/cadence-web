import { type StopBatchOperationResponse as StopBatchOperationResponseProto } from '@/__generated__/proto-ts/uber/cadence/api/v1/StopBatchOperationResponse';
import { type DefaultMiddlewaresContext } from '@/utils/route-handlers-middleware';

export type RouteParams = {
  domain: string;
  cluster: string;
  batchId: string;
};

export type RequestParams = {
  params: RouteParams;
};

export type StopBatchOperationResponse = StopBatchOperationResponseProto;

export type Context = DefaultMiddlewaresContext;

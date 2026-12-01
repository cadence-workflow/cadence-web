import { type UpdateBatchOperationResponse as UpdateBatchOperationResponseProto } from '@/__generated__/proto-ts/uber/cadence/api/v1/UpdateBatchOperationResponse';
import { type DefaultMiddlewaresContext } from '@/utils/route-handlers-middleware';

export type RouteParams = {
  domain: string;
  cluster: string;
  batchId: string;
};

export type RequestParams = {
  params: RouteParams;
};

export type UpdateBatchOperationResponse = UpdateBatchOperationResponseProto;

export type Context = DefaultMiddlewaresContext;

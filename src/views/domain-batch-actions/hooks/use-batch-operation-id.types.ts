export type UseBatchOperationIdParams = {
  domain: string;
  workflowId: string;
};

export type UseBatchOperationIdResult = {
  batchId: string | undefined;
  isFlagLoading: boolean;
  isFlagError: boolean;
};

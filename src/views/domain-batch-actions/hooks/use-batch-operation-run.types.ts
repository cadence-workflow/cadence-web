export type UseBatchOperationRunParams = {
  domain: string;
  cluster: string;
  // The lookup only runs once the batch has started and has an ID.
  batchId: string | undefined;
};

export type BatchOperationRun = {
  workflowId: string;
  runId: string | undefined;
};

export type UseTerminateBatchActionParams = {
  domain: string;
  cluster: string;
  workflowId: string;
  onSuccess?: () => void;
};

export type UseTerminateBatchActionResult = {
  terminate: (runId: string) => void;
  isTerminating: boolean;
};

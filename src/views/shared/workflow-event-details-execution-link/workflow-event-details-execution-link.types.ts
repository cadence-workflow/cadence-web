export type Props = {
  cluster: string;
  domain: string;
  workflowId: string;
  runId: string;
  /**
   * Open the execution in a new tab. Only applies when both a workflow id and a
   * run id are known: a workflow-id-only link is a search and keeps the current
   * tab, so the reader does not lose their place.
   */
  openInNewTab?: boolean;
};

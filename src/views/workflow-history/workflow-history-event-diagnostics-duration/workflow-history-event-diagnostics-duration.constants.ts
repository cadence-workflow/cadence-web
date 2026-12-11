export const DIAGNOSTICS_DURATION_METADATA_KEYS = [
  'ConfiguredTimeout',
  'StartToCloseTimeout',
  'HeartBeatTimeout',
  'TimeElapsed',
  'ExecutionTime',
  'WorkflowTimeout',
] as const;

export const DIAGNOSTICS_DURATION_METADATA_PATHS = [
  'ActivityMissingHeartbeatTimeout.Threshold',
] as const;

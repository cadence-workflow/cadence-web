import { type PageQueryParamSetterValues } from '@/hooks/use-page-query-params/use-page-query-params.types';
import { domainBatchActionsQueryParamsConfig } from '@/views/domain-page/config/domain-page-query-params.config';
import { WORKFLOW_STATUSES } from '@/views/shared/workflow-status-tag/workflow-status-tag.constants';

export const DRAFT_ACTION_ID = 'draft';

// Derived from the batch query params config
// so a new batch param is reset automatically. Discarding or starting a new
// draft applies this, preventing stale "Select"/"Query" mode state from
// leaking across drafts.
export const BATCH_DRAFT_RESET_PARAMS = Object.fromEntries(
  domainBatchActionsQueryParamsConfig.map((param) => [param.key, undefined])
) as Partial<
  PageQueryParamSetterValues<typeof domainBatchActionsQueryParamsConfig>
>;

export const BATCH_ACTION_RPS_DEFAULT = 100;
export const BATCH_ACTIONS_PAGE_SIZE = 10;

// Prefilled query for a new batch action: all running (not-yet-closed)
// workflows on the domain.
export const BATCH_ACTION_DEFAULT_QUERY = 'CloseTime = missing';

// Hints shown under the workflows header in query mode.
export const BATCH_ACTION_EMPTY_QUERY_ERROR = 'Query must not be empty';
export const BATCH_ACTION_DEFAULT_QUERY_HINT =
  'Showing all running workflows. Edit the query to narrow the set.';

// Prefilled status filter for a new batch action in "Select" mode: running
// (not-yet-closed) workflows only.
export const BATCH_ACTION_DEFAULT_STATUSES = [WORKFLOW_STATUSES.running];

// Hint shown under the workflows header in select mode while only the default
// running-status filter is applied.
export const BATCH_ACTION_DEFAULT_SELECT_HINT =
  'Showing running workflows. Edit filters to see more workflows.';

export const BATCH_ACTION_TASK_LIST = 'cadence-sys-batcher-tasklist';
export const BATCH_ACTION_EXECUTION_TIMEOUT_SECONDS = 20 * 365 * 24 * 60 * 60;

// Signal sent to a running batcher workflow to adjust its RPS on the fly.
export const BATCH_ACTION_TUNE_SIGNAL_NAME = 'cadence-sys-batch-tune-signal';

// Reason sent when stopping a batch from the UI, as the BatchAPI requires one.
export const BATCH_ACTION_STOP_REASON = 'Stopped from the cadence-web UI';

// Reading the run ID of a batch right after starting it can fail with a
// not-found briefly while the new workflow becomes visible, so the lookup
// query is retried a few times.
export const BATCH_RUN_LOOKUP_MAX_ATTEMPTS = 3;
export const BATCH_RUN_LOOKUP_RETRY_DELAY_MS = 300;

// Until the BatchAPI flag has loaded, the UI can't tell which endpoints to
// use, so writes are refused instead of falling back to the old ones.
export const BATCH_OPERATIONS_FLAG_LOADING_ERROR =
  'Batch action settings are still loading. Try again in a moment.';
export const BATCH_OPERATIONS_FLAG_ERROR =
  'Batch action settings could not be loaded. Refresh the page and try again.';

export const BATCH_ACTION_DETAIL_REFETCH_INTERVAL = 5000;

// Poll interval for the sidebar list so newly started / status-changed actions
// show up without a manual refresh.
export const BATCH_ACTIONS_LIST_REFETCH_INTERVAL = 10000;

// Delay before refreshing the list after starting a batch action, to allow the
// new batcher workflow to become visible (visibility propagation lag).
export const BATCH_ACTION_LIST_INVALIDATE_TIMEOUT_MS = 2000;

// Tooltip shown on a disabled per-row checkbox while "select all" is active.
export const BATCH_ACTION_SELECT_ALL_ROW_TOOLTIP =
  'Turn off "Select all" to choose workflows individually.';

// Logical cap on the query text rendered in the (CSS-ellipsized) pill.
export const BATCH_ACTION_QUERY_MAX_DISPLAY_LENGTH = 1200;

import { type WorkflowExecutionCloseStatus } from '@/__generated__/proto-ts/uber/cadence/api/v1/WorkflowExecutionCloseStatus';

import {
  type HistoryEventsGroup,
  type Props as WorkflowHistoryProps,
} from '../workflow-history.types';

export type Props = {
  // Core data props
  decodedPageUrlParams: WorkflowHistoryProps['params'];
  eventGroup: HistoryEventsGroup;
  workflowCloseStatus?: WorkflowExecutionCloseStatus | null;
  isWorkflowRunning: boolean;
  workflowCloseTimeMs?: number | null;
  workflowIsArchived: boolean;

  // Expansion state
  getIsEventExpanded: (eventId: string) => boolean;
  toggleIsEventExpanded: (eventId: string) => void;
  selectedEventId?: string;

  // UI behavior
  onReset?: () => void;
  showLoadingMoreEvents: boolean;
  onClickShowInTimeline: () => void;

  // Diagnostics
  getIsDiagnosticsIssueExpanded: (issueExpansionId: string) => boolean;
  toggleIsDiagnosticsIssueExpanded: (issueExpansionId: string) => void;
};

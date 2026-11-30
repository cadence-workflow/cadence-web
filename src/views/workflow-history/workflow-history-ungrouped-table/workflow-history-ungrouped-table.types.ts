import { type RefObject } from 'react';

import { type VirtuosoHandle } from 'react-virtuoso';

import { type WorkflowExecutionCloseStatus } from '@/__generated__/proto-ts/uber/cadence/api/v1/WorkflowExecutionCloseStatus';
import { type RequestError } from '@/utils/request/request-error';
import { type WorkflowPageTabsParams } from '@/views/workflow-page/workflow-page-tabs/workflow-page-tabs.types';

import {
  type HistoryGroupEventMetadata,
  type ExtendedHistoryEvent,
  type HistoryEventsGroup,
} from '../workflow-history.types';

export type Props = {
  // Data and state props
  ungroupedEventsInfo: Array<UngroupedEventInfo>;
  workflowStartTimeMs: number | null;
  selectedEventId?: string;
  decodedPageUrlParams: WorkflowPageTabsParams;
  resetToDecisionEventId: (decisionEventId: string) => void;

  // Workflow state props
  workflowIsArchived: boolean;
  workflowCloseStatus: WorkflowExecutionCloseStatus | null | undefined;
  isWorkflowRunning: boolean;
  loadingMoreEvents: boolean;

  // React Query props
  error: RequestError | null;
  hasMoreEvents: boolean;
  isFetchingMoreEvents: boolean;
  fetchMoreEvents: () => void;

  // Event expansion state management
  getIsEventExpanded: (eventId: string) => boolean;
  toggleIsEventExpanded: (eventId: string) => void;

  // Virtualization props
  setVisibleRange: ({
    startIndex,
    endIndex,
  }: {
    startIndex: number;
    endIndex: number;
  }) => void;
  virtuosoRef: RefObject<VirtuosoHandle | null>;

  // Timeline integration
  onClickShowGroupInTimeline: (eventGroupId: string) => void;

  // Diagnostics
  getIsDiagnosticsIssueExpanded: (issueExpansionId: string) => boolean;
  toggleIsDiagnosticsIssueExpanded: (issueExpansionId: string) => void;
};

export type UngroupedEventInfo = {
  id: string;
  groupId: string;
  event: ExtendedHistoryEvent;
  eventMetadata: HistoryGroupEventMetadata;
  eventGroup: HistoryEventsGroup;
  label: string;
  shortLabel?: string;
  canReset?: boolean;
};

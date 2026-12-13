import {
  MdBlock,
  MdCheckCircleOutline,
  MdHourglassTop,
  MdOutlinePending,
  MdReportGmailerrorred,
} from 'react-icons/md';

import { styled } from '../workflow-history-event-status-badge/workflow-history-event-status-badge.styles';
import { type WorkflowHistoryEventStatusBadgeConfig } from '../workflow-history-event-status-badge/workflow-history-event-status-badge.types';
import { type WorkflowEventStatus } from '../workflow-history.types';

const workflowHistoryEventStatusBadgesConfig = {
  COMPLETED: {
    icon: MdCheckCircleOutline,
    hierarchy: 'secondary',
    color: 'positive',
  },
  FAILED: {
    icon: MdReportGmailerrorred,
    hierarchy: 'primary',
    color: 'negative',
  },
  CANCELED: {
    icon: MdBlock,
    hierarchy: 'secondary',
    color: 'negative',
  },
  ONGOING: {
    icon: styled.OngoingSpinner,
    hierarchy: 'primary',
    color: 'accent',
  },
  WAITING: {
    icon: MdHourglassTop,
    hierarchy: 'secondary',
    color: 'primary',
  },
} as const satisfies Record<
  WorkflowEventStatus,
  WorkflowHistoryEventStatusBadgeConfig
>;

// Static, neutral badge for ONGOING and WAITING events after the workflow has
// closed, so the badge no longer suggests that work is still progressing
export const closedWorkflowPendingStatusBadgeConfig = {
  icon: MdOutlinePending,
  hierarchy: 'secondary',
  color: 'primary',
} as const satisfies WorkflowHistoryEventStatusBadgeConfig;

export default workflowHistoryEventStatusBadgesConfig;

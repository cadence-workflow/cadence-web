import { Badge } from 'baseui/badge';
import { Skeleton } from 'baseui/skeleton';

import workflowHistoryEventStatusBadgesConfig, {
  closedWorkflowOngoingStatusBadgeConfig,
} from '../config/workflow-history-event-status-badges.config';

import {
  overrides,
  styled,
} from './workflow-history-event-status-badge.styles';
import { type Props } from './workflow-history-event-status-badge.types';

export default function WorkflowHistoryEventStatusBadge({
  status,
  statusText,
  isLoading,
  workflowCloseStatus,
}: Props) {
  if (isLoading) {
    return (
      <Skeleton
        height="20px"
        width="80px"
        overrides={overrides.badgeSkeleton}
        animation
      />
    );
  }

  const isWorkflowClosed =
    Boolean(workflowCloseStatus) &&
    workflowCloseStatus !== 'WORKFLOW_EXECUTION_CLOSE_STATUS_INVALID';

  const {
    icon: Icon,
    hierarchy,
    color,
  } = status === 'ONGOING' && isWorkflowClosed
    ? closedWorkflowOngoingStatusBadgeConfig
    : workflowHistoryEventStatusBadgesConfig[status];

  // TODO @adhitya.mamallan - once we update Baseweb to 16, use the new Tag here
  return (
    <Badge
      aria-label={`status-badge-${status}`}
      hierarchy={hierarchy}
      color={color}
      overrides={overrides.badge}
      content={
        <styled.BadgeContentContainer>
          <Icon size={14} />
          {statusText}
        </styled.BadgeContentContainer>
      }
    />
  );
}

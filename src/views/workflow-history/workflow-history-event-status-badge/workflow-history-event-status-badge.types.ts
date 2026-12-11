import { type Hierarchy, type Color } from 'baseui/badge';
import { type IconProps } from 'baseui/icon';

import { type WorkflowExecutionCloseStatus } from '@/__generated__/proto-ts/uber/cadence/api/v1/WorkflowExecutionCloseStatus';

import { type WorkflowEventStatus } from '../workflow-history.types';

export type WorkflowHistoryEventStatusBadgeConfig = {
  icon: React.ComponentType<{
    size?: IconProps['size'];
    color?: IconProps['color'];
  }>;
  hierarchy: Hierarchy;
  color: Color;
};

export type Props = {
  status: WorkflowEventStatus;
  statusText?: string;
  isLoading?: boolean;
  workflowCloseStatus?: WorkflowExecutionCloseStatus | null;
};

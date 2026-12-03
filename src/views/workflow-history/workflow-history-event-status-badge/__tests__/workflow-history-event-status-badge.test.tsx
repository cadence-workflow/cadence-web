import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import { type WorkflowEventStatus } from '../../workflow-history.types';
import WorkflowHistoryEventStatusBadge from '../workflow-history-event-status-badge';
import type {
  Props,
  WorkflowHistoryEventStatusBadgeConfig,
} from '../workflow-history-event-status-badge.types';

jest.mock('baseui/badge', () => ({
  Badge: jest.fn(({ content, hierarchy, color }) => (
    <div data-testid="badge" data-hierarchy={hierarchy} data-color={color}>
      {content}
    </div>
  )),
}));

jest.mock('baseui/skeleton', () => ({
  Skeleton: jest.fn(() => <div data-testid="skeleton" />),
}));

jest.mock('../../config/workflow-history-event-status-badges.config', () => ({
  __esModule: true,
  default: {
    COMPLETED: {
      icon: ({ size }) => (
        <span data-testid="icon-completed" data-size={size}>
          CompletedIcon
        </span>
      ),
      hierarchy: 'secondary',
      color: 'positive',
    },
    FAILED: {
      icon: ({ size }) => (
        <span data-testid="icon-failed" data-size={size}>
          FailedIcon
        </span>
      ),
      hierarchy: 'primary',
      color: 'negative',
    },
    CANCELED: {
      icon: ({ size }) => (
        <span data-testid="icon-canceled" data-size={size}>
          CanceledIcon
        </span>
      ),
      hierarchy: 'secondary',
      color: 'negative',
    },
    ONGOING: {
      icon: ({ size }) => (
        <span data-testid="icon-ongoing" data-size={size}>
          OngoingIcon
        </span>
      ),
      hierarchy: 'primary',
      color: 'accent',
    },
    WAITING: {
      icon: ({ size }) => (
        <span data-testid="icon-waiting" data-size={size}>
          WaitingIcon
        </span>
      ),
      hierarchy: 'secondary',
      color: 'primary',
    },
  } satisfies Record<
    WorkflowEventStatus,
    WorkflowHistoryEventStatusBadgeConfig
  >,
  closedWorkflowOngoingStatusBadgeConfig: {
    icon: ({ size }) => (
      <span data-testid="icon-closed-ongoing" data-size={size}>
        ClosedOngoingIcon
      </span>
    ),
    hierarchy: 'secondary',
    color: 'primary',
  } satisfies WorkflowHistoryEventStatusBadgeConfig,
}));

describe(WorkflowHistoryEventStatusBadge.name, () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders skeleton when isLoading is true', () => {
    setup({ status: 'COMPLETED', isLoading: true });

    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
    expect(screen.queryByTestId('badge')).not.toBeInTheDocument();
  });

  it('renders badge when isLoading is false', () => {
    setup({ status: 'COMPLETED', isLoading: false });

    expect(screen.queryByTestId('skeleton')).not.toBeInTheDocument();
    expect(screen.getByTestId('badge')).toBeInTheDocument();
  });

  it('renders badge when isLoading is not provided', () => {
    setup({ status: 'COMPLETED' });

    expect(screen.queryByTestId('skeleton')).not.toBeInTheDocument();
    expect(screen.getByTestId('badge')).toBeInTheDocument();
  });

  it('renders statusText inside the badge', () => {
    setup({ status: 'COMPLETED', statusText: 'Done' });

    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('renders COMPLETED badge with correct icon, hierarchy, and color', () => {
    setup({ status: 'COMPLETED', statusText: 'Completed' });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'secondary');
    expect(badge).toHaveAttribute('data-color', 'positive');
    expect(screen.getByTestId('icon-completed')).toBeInTheDocument();
  });

  it('renders FAILED badge with correct icon, hierarchy, and color', () => {
    setup({ status: 'FAILED', statusText: 'Failed' });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'primary');
    expect(badge).toHaveAttribute('data-color', 'negative');
    expect(screen.getByTestId('icon-failed')).toBeInTheDocument();
  });

  it('renders CANCELED badge with correct icon, hierarchy, and color', () => {
    setup({ status: 'CANCELED', statusText: 'Canceled' });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'secondary');
    expect(badge).toHaveAttribute('data-color', 'negative');
    expect(screen.getByTestId('icon-canceled')).toBeInTheDocument();
  });

  it('renders ONGOING badge with correct icon, hierarchy, and color', () => {
    setup({ status: 'ONGOING', statusText: 'Ongoing' });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'primary');
    expect(badge).toHaveAttribute('data-color', 'accent');
    expect(screen.getByTestId('icon-ongoing')).toBeInTheDocument();
  });

  it('keeps the ONGOING badge while the workflow is running', () => {
    setup({
      status: 'ONGOING',
      statusText: 'Started',
      workflowCloseStatus: 'WORKFLOW_EXECUTION_CLOSE_STATUS_INVALID',
    });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'primary');
    expect(badge).toHaveAttribute('data-color', 'accent');
    expect(screen.getByTestId('icon-ongoing')).toBeInTheDocument();
    expect(screen.queryByTestId('icon-closed-ongoing')).not.toBeInTheDocument();
  });

  it('renders a static neutral badge for ONGOING status once the workflow is closed', () => {
    setup({
      status: 'ONGOING',
      statusText: 'Started',
      workflowCloseStatus: 'WORKFLOW_EXECUTION_CLOSE_STATUS_COMPLETED',
    });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'secondary');
    expect(badge).toHaveAttribute('data-color', 'primary');
    expect(screen.getByTestId('icon-closed-ongoing')).toBeInTheDocument();
    expect(screen.queryByTestId('icon-ongoing')).not.toBeInTheDocument();
    expect(screen.getByText('Started')).toBeInTheDocument();
  });

  it('does not change non-ONGOING badges once the workflow is closed', () => {
    setup({
      status: 'COMPLETED',
      statusText: 'Completed',
      workflowCloseStatus: 'WORKFLOW_EXECUTION_CLOSE_STATUS_FAILED',
    });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'secondary');
    expect(badge).toHaveAttribute('data-color', 'positive');
    expect(screen.getByTestId('icon-completed')).toBeInTheDocument();
  });

  it('renders WAITING badge with correct icon, hierarchy, and color', () => {
    setup({ status: 'WAITING', statusText: 'Waiting' });

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-hierarchy', 'secondary');
    expect(badge).toHaveAttribute('data-color', 'primary');
    expect(screen.getByTestId('icon-waiting')).toBeInTheDocument();
  });
});

function setup(props: Props) {
  return render(<WorkflowHistoryEventStatusBadge {...props} />);
}

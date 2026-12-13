import React from 'react';

import { VirtuosoMockContext } from 'react-virtuoso';

import { render, screen, userEvent, waitFor } from '@/test-utils/rtl';

import { type RequestError } from '@/utils/request/request-error';
import { mockActivityEventGroup } from '@/views/workflow-history/__fixtures__/workflow-history-event-groups';
import { type WorkflowPageTabsParams } from '@/views/workflow-page/workflow-page-tabs/workflow-page-tabs.types';

import { createUngroupedEventsInfo } from '../../__fixtures__/ungrouped-events-info';
import type WorkflowHistoryTableFooter from '../../workflow-history-table-footer/workflow-history-table-footer';
import WorkflowHistoryUngroupedTable from '../workflow-history-ungrouped-table';
import { type UngroupedEventInfo } from '../workflow-history-ungrouped-table.types';

jest.mock<typeof WorkflowHistoryTableFooter>(
  '../../workflow-history-table-footer/workflow-history-table-footer',
  () =>
    jest.fn(
      ({
        error,
        canFetchMoreEvents,
        isFetchingMoreEvents,
        fetchMoreEvents,
      }) => (
        <div data-testid="timeline-load-more">
          {error && <div data-testid="load-more-error">Error loading more</div>}
          {canFetchMoreEvents && (
            <div data-testid="has-next-page">Has more</div>
          )}
          {isFetchingMoreEvents && (
            <div data-testid="is-fetching">Fetching...</div>
          )}
          <button onClick={fetchMoreEvents} data-testid="fetch-more-button">
            Fetch More
          </button>
        </div>
      )
    )
);

jest.mock(
  '../../workflow-history-ungrouped-event/workflow-history-ungrouped-event',
  () =>
    jest.fn(
      ({
        eventInfo,
        isExpanded,
        toggleIsExpanded,
        onReset,
        onClickShowInTimeline,
        animateOnEnter,
        isWorkflowClosed,
      }) => (
        <div
          data-testid="workflow-history-ungrouped-event"
          data-expanded={isExpanded}
          data-animate-on-enter={animateOnEnter}
          data-is-workflow-closed={String(isWorkflowClosed)}
          data-event-id={eventInfo.id}
        >
          <button onClick={toggleIsExpanded}>Toggle Event</button>
          <div>Event ID: {eventInfo.id}</div>
          <div>Label: {eventInfo.label}</div>
          {onReset && <button onClick={onReset}>Reset Event</button>}
          <button onClick={onClickShowInTimeline}>Show in timeline</button>
        </div>
      )
    )
);

describe(WorkflowHistoryUngroupedTable.name, () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render all column headers in correct order', () => {
    setup();

    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Event group')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Time')).toBeInTheDocument();
    expect(screen.getByText('Elapsed')).toBeInTheDocument();
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('should render events from event groups', () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      ['group-1', mockActivityEventGroup],
    ]);
    setup({ ungroupedEventsInfo });

    const events = screen.getAllByTestId('workflow-history-ungrouped-event');
    expect(events.length).toBeGreaterThan(0);
    expect(events[0]).toHaveTextContent('Event ID:');
  });

  it('should render events with correct labels from groups', () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      ['group-1', mockActivityEventGroup],
    ]);
    setup({ ungroupedEventsInfo });

    const events = screen.getAllByTestId('workflow-history-ungrouped-event');
    expect(events[0]).toHaveTextContent(
      `Label: ${mockActivityEventGroup.label}`
    );
  });

  it('should handle event expansion toggle', async () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      ['group-1', mockActivityEventGroup],
    ]);
    const { user, mockToggleIsEventExpanded } = setup({
      ungroupedEventsInfo,
    });

    const toggleButtons = screen.getAllByText('Toggle Event');
    await user.click(toggleButtons[0]);

    const firstEventId =
      mockActivityEventGroup.events[0].eventId ??
      mockActivityEventGroup.events[0].computedEventId;
    expect(mockToggleIsEventExpanded).toHaveBeenCalledWith(firstEventId);
  });

  it('should pass isExpanded state to events', () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      ['group-1', mockActivityEventGroup],
    ]);
    const firstEventId =
      mockActivityEventGroup.events[0].eventId ??
      mockActivityEventGroup.events[0].computedEventId;

    setup({
      ungroupedEventsInfo,
      getIsEventExpanded: jest.fn((id) => id === firstEventId),
    });

    const events = screen.getAllByTestId('workflow-history-ungrouped-event');
    expect(events[0]).toHaveAttribute('data-expanded', 'true');
    if (events.length > 1) {
      expect(events[1]).toHaveAttribute('data-expanded', 'false');
    }
  });

  it('should pass hasMoreEvents to load more component', () => {
    setup({
      hasMoreEvents: true,
      isFetchingMoreEvents: false,
      fetchMoreEvents: jest.fn(),
    });

    expect(screen.getByTestId('timeline-load-more')).toBeInTheDocument();
    expect(screen.getByTestId('has-next-page')).toBeInTheDocument();
  });

  it('should pass isWorkflowClosed to WorkflowHistoryUngroupedEvent', () => {
    setup({
      ungroupedEventsInfo: createUngroupedEventsInfo([
        ['group-1', mockActivityEventGroup],
      ]),
      isWorkflowClosed: true,
    });

    expect(
      screen.getAllByTestId('workflow-history-ungrouped-event')[0]
    ).toHaveAttribute('data-is-workflow-closed', 'true');
  });

  it('should pass animateOnEnter for selectedEventId', async () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      ['group-1', mockActivityEventGroup],
    ]);
    const firstEventId =
      mockActivityEventGroup.events[0].eventId ??
      mockActivityEventGroup.events[0].computedEventId;

    setup({
      ungroupedEventsInfo,
      selectedEventId: firstEventId,
    });

    await waitFor(() => {
      const events = screen.getAllByTestId('workflow-history-ungrouped-event');
      expect(events[0]).toHaveAttribute('data-animate-on-enter', 'true');
    });
  });

  it('should call resetToDecisionEventId when reset button is clicked on resettable event', async () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      [
        'group-1',
        {
          ...mockActivityEventGroup,
          resetToDecisionEventId: mockActivityEventGroup.events[0].eventId,
        },
      ],
    ]);
    const { user, mockResetToDecisionEventId } = setup({
      ungroupedEventsInfo,
    });

    const resetButtons = screen.getAllByText('Reset Event');
    await user.click(resetButtons[0]);

    const firstEventId =
      mockActivityEventGroup.events[0].eventId ??
      mockActivityEventGroup.events[0].computedEventId;
    expect(mockResetToDecisionEventId).toHaveBeenCalledWith(firstEventId);
  });

  it('should not show reset button for non-resettable events', () => {
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      [
        'group-1',
        {
          ...mockActivityEventGroup,
          resetToDecisionEventId: undefined,
        },
      ],
    ]);
    setup({ ungroupedEventsInfo });

    expect(screen.queryByText('Reset Event')).not.toBeInTheDocument();
  });

  it('should call onClickShowGroupInTimeline with correct groupId when show in timeline is clicked', async () => {
    const groupId = 'group-1';
    const ungroupedEventsInfo = createUngroupedEventsInfo([
      [groupId, mockActivityEventGroup],
    ]);
    const { user, mockOnClickShowEventInTimeline } = setup({
      ungroupedEventsInfo,
    });

    const showInTimelineButtons = screen.getAllByText('Show in timeline');
    await user.click(showInTimelineButtons[0]);

    expect(mockOnClickShowEventInTimeline).toHaveBeenCalledWith(groupId);
  });
});

function setup({
  ungroupedEventsInfo = [],
  workflowStartTimeMs = null,
  error = null,
  hasMoreEvents = false,
  isFetchingMoreEvents = false,
  fetchMoreEvents = jest.fn(),
  setVisibleRange = jest.fn(),
  decodedPageUrlParams = {
    domain: 'test-domain',
    cluster: 'test-cluster',
    workflowId: 'test-workflow-id',
    runId: 'test-run-id',
    workflowTab: 'history',
  },
  selectedEventId,
  isWorkflowClosed,
  getIsEventExpanded = jest.fn(() => false),
  toggleIsEventExpanded = jest.fn(),
  resetToDecisionEventId = jest.fn(),
  onClickShowGroupInTimeline = jest.fn(),
  getIsDiagnosticsIssueExpanded = jest.fn(() => false),
  toggleIsDiagnosticsIssueExpanded = jest.fn(),
}: {
  ungroupedEventsInfo?: Array<UngroupedEventInfo>;
  workflowStartTimeMs?: number | null;
  error?: RequestError | null;
  hasMoreEvents?: boolean;
  isFetchingMoreEvents?: boolean;
  fetchMoreEvents?: () => void;
  setVisibleRange?: ({
    startIndex,
    endIndex,
  }: {
    startIndex: number;
    endIndex: number;
  }) => void;
  initialStartIndex?: number;
  decodedPageUrlParams?: WorkflowPageTabsParams;
  selectedEventId?: string;
  isWorkflowClosed?: boolean;
  getIsEventExpanded?: (eventId: string) => boolean;
  toggleIsEventExpanded?: (eventId: string) => void;
  resetToDecisionEventId?: (decisionEventId: string) => void;
  onClickShowGroupInTimeline?: (eventGroupId: string) => void;
  getIsDiagnosticsIssueExpanded?: (issueExpansionId: string) => boolean;
  toggleIsDiagnosticsIssueExpanded?: (issueExpansionId: string) => void;
} = {}) {
  const virtuosoRef = { current: null };
  const user = userEvent.setup();

  render(
    <VirtuosoMockContext.Provider
      value={{ viewportHeight: 1000, itemHeight: 36 }}
    >
      <WorkflowHistoryUngroupedTable
        ungroupedEventsInfo={ungroupedEventsInfo}
        workflowStartTimeMs={workflowStartTimeMs}
        virtuosoRef={virtuosoRef}
        setVisibleRange={setVisibleRange}
        decodedPageUrlParams={decodedPageUrlParams}
        selectedEventId={selectedEventId}
        getIsEventExpanded={getIsEventExpanded}
        toggleIsEventExpanded={toggleIsEventExpanded}
        resetToDecisionEventId={resetToDecisionEventId}
        workflowIsArchived={false}
        workflowCloseStatus={'WORKFLOW_EXECUTION_CLOSE_STATUS_INVALID'}
        isWorkflowClosed={isWorkflowClosed}
        loadingMoreEvents={false}
        error={error}
        hasMoreEvents={hasMoreEvents}
        fetchMoreEvents={fetchMoreEvents}
        isFetchingMoreEvents={isFetchingMoreEvents}
        onClickShowGroupInTimeline={onClickShowGroupInTimeline}
        getIsDiagnosticsIssueExpanded={getIsDiagnosticsIssueExpanded}
        toggleIsDiagnosticsIssueExpanded={toggleIsDiagnosticsIssueExpanded}
      />
    </VirtuosoMockContext.Provider>
  );

  return {
    user,
    virtuosoRef,
    mockFetchMoreEvents: fetchMoreEvents,
    mockSetVisibleRange: setVisibleRange,
    mockToggleIsEventExpanded: toggleIsEventExpanded,
    mockResetToDecisionEventId: resetToDecisionEventId,
    mockOnClickShowEventInTimeline: onClickShowGroupInTimeline,
  };
}

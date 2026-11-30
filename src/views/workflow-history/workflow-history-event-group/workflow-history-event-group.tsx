import { useCallback, useMemo } from 'react';

import { Panel } from 'baseui/accordion';
import { MdCircle } from 'react-icons/md';

import formatDate from '@/utils/data-formatters/format-date';
import WorkflowHistoryGroupLabel from '@/views/workflow-history/workflow-history-group-label/workflow-history-group-label';
import WorkflowHistoryTimelineResetButton from '@/views/workflow-history/workflow-history-timeline-reset-button/workflow-history-timeline-reset-button';

import workflowHistoryEventGroupCategoryColorsConfig from '../config/workflow-history-event-group-category-colors.config';
import getEventGroupCategory from '../helpers/get-event-group-category';
import getEventKey from '../helpers/get-event-key';
import useGroupDetailsEntries from '../hooks/use-group-details-entries';
import WorkflowHistoryDetailsRow from '../workflow-history-details-row/workflow-history-details-row';
import WorkflowHistoryEventGroupDuration from '../workflow-history-event-group-duration/workflow-history-event-group-duration';
import WorkflowHistoryEventStatusBadge from '../workflow-history-event-status-badge/workflow-history-event-status-badge';
import WorkflowHistoryGroupDetails from '../workflow-history-group-details/workflow-history-group-details';

import {
  overrides as getOverrides,
  styled,
} from './workflow-history-event-group.styles';
import { type Props } from './workflow-history-event-group.types';

export default function WorkflowHistoryEventGroup({
  eventGroup,
  selectedEventId,
  workflowCloseTimeMs,
  workflowCloseStatus,
  isWorkflowRunning,
  workflowIsArchived,
  showLoadingMoreEvents,
  decodedPageUrlParams,
  onReset,
  getIsEventExpanded,
  toggleIsEventExpanded,
  onClickShowInTimeline,
  getIsDiagnosticsIssueExpanded,
  toggleIsDiagnosticsIssueExpanded,
}: Props) {
  const {
    status,
    label,
    shortLabel,
    timeMs,
    startTimeMs,
    closeTimeMs,
    expectedEndTimeInfo,
    events,
    eventsMetadata,
    hasMissingEvents,
    resetToDecisionEventId,
  } = eventGroup;

  const eventGroupCategory = getEventGroupCategory(eventGroup);

  const handleReset = useCallback(() => {
    if (onReset) {
      onReset();
    }
  }, [onReset]);

  const { groupSummaryDetails, groupDetailsEntriesWithSummary } =
    useGroupDetailsEntries(eventGroup);

  const handleGroupExpansionStateChange = useCallback(
    (newExpanded: boolean) => {
      events.forEach((event) => {
        const eventKey = getEventKey(event);
        if (eventKey && getIsEventExpanded(eventKey) !== newExpanded)
          toggleIsEventExpanded(eventKey);
      });
    },
    [events, getIsEventExpanded, toggleIsEventExpanded]
  );

  const handleExpandGroup = useCallback(
    () => handleGroupExpansionStateChange(true),
    [handleGroupExpansionStateChange]
  );

  const handleCollapseGroup = useCallback(
    () => handleGroupExpansionStateChange(false),
    [handleGroupExpansionStateChange]
  );

  const isGroupExpanded = events.some((event) => {
    const eventKey = getEventKey(event);
    return !!eventKey && getIsEventExpanded(eventKey);
  });

  const animateOnEnter = useMemo(
    () =>
      groupDetailsEntriesWithSummary.some(
        ([eventKey]) => eventKey === selectedEventId
      ),
    [groupDetailsEntriesWithSummary, selectedEventId]
  );

  const overrides = getOverrides(eventGroupCategory, animateOnEnter);

  return (
    <Panel
      title={
        <styled.HeaderContent>
          <MdCircle
            color={
              workflowHistoryEventGroupCategoryColorsConfig[eventGroupCategory]
                .content
            }
          />
          <styled.HeaderLabel>
            <WorkflowHistoryGroupLabel label={label} shortLabel={shortLabel} />
          </styled.HeaderLabel>
          <styled.StatusContainer>
            <WorkflowHistoryEventStatusBadge
              status={status}
              statusText={eventsMetadata.at(-1)?.label}
              isLoading={showLoadingMoreEvents}
              isWorkflowClosed={!isWorkflowRunning}
            />
          </styled.StatusContainer>
          <div>{timeMs ? formatDate(timeMs) : null}</div>
          <div>
            <WorkflowHistoryEventGroupDuration
              startTime={startTimeMs}
              closeTime={closeTimeMs}
              workflowIsArchived={workflowIsArchived}
              eventsCount={events.length}
              workflowCloseStatus={workflowCloseStatus}
              loadingMoreEvents={showLoadingMoreEvents}
              hasMissingEvents={hasMissingEvents}
              workflowCloseTime={workflowCloseTimeMs}
              expectedEndTimeInfo={expectedEndTimeInfo}
            />
          </div>
          <styled.SummarizedDetailsContainer>
            <WorkflowHistoryDetailsRow
              detailsEntries={groupSummaryDetails}
              diagnosticsIssues={eventGroup.diagnosticsIssues}
              isEventExpanded={isGroupExpanded}
              onExpandEvent={handleExpandGroup}
              onCollapseEvent={handleCollapseGroup}
              {...decodedPageUrlParams}
            />
          </styled.SummarizedDetailsContainer>
          <styled.ActionsContainer>
            {resetToDecisionEventId && (
              <WorkflowHistoryTimelineResetButton
                workflowId={decodedPageUrlParams.workflowId}
                runId={decodedPageUrlParams.runId}
                domain={decodedPageUrlParams.domain}
                cluster={decodedPageUrlParams.cluster}
                onReset={handleReset}
              />
            )}
          </styled.ActionsContainer>
        </styled.HeaderContent>
      }
      expanded={isGroupExpanded}
      onChange={({ expanded }) => handleGroupExpansionStateChange(expanded)}
      overrides={overrides.panel}
    >
      <styled.GroupDetailsGridContainer>
        <styled.GroupDetailsNameSpacer />
        <styled.GroupDetailsContainer>
          <WorkflowHistoryGroupDetails
            groupDetailsEntries={groupDetailsEntriesWithSummary}
            initialEventId={selectedEventId}
            workflowPageParams={decodedPageUrlParams}
            onClose={() => handleGroupExpansionStateChange(false)}
            onClickShowInTimeline={onClickShowInTimeline}
            getIsDiagnosticsIssueExpanded={getIsDiagnosticsIssueExpanded}
            toggleIsDiagnosticsIssueExpanded={toggleIsDiagnosticsIssueExpanded}
          />
        </styled.GroupDetailsContainer>
      </styled.GroupDetailsGridContainer>
    </Panel>
  );
}

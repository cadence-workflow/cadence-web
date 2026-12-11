import { createElement } from 'react';

import formatDate from '@/utils/data-formatters/format-date';
import formatDuration from '@/utils/data-formatters/format-duration';
import CronScheduleWithDescription from '@/views/shared/cron-schedule-description/cron-schedule-description';
import WorkflowEventDetailsExecutionLink from '@/views/shared/workflow-event-details-execution-link/workflow-event-details-execution-link';
import WorkflowHistoryEventDetailsPlaceholderText from '@/views/workflow-history/workflow-history-event-details-placeholder-text/workflow-history-event-details-placeholder-text';

import getTaskListHandlerKindForEventType from '../../shared/workflow-history-event-details-task-list-link/helpers/get-task-list-handler-kind-for-event-type';
import WorkflowHistoryEventDetailsTaskListLink from '../../shared/workflow-history-event-details-task-list-link/workflow-history-event-details-task-list-link';
import { type EventDetailsConfig } from '../workflow-history-event-details/workflow-history-event-details.types';
import WorkflowHistoryGroupDetailsJson from '../workflow-history-group-details-json/workflow-history-group-details-json';

const workflowHistoryEventGroupDetailsConfig = [
  {
    name: 'Filter empty value',
    customMatcher: ({ value }) => value === null || value === undefined,
    hide: () => true,
  },
  {
    name: 'Filter unneeded values',
    pathRegex: '(taskId|eventType)$',
    hide: () => true,
  },
  {
    name: 'Cluster attribute scope label',
    pathRegex: 'activeClusterSelectionPolicy\\.clusterAttribute\\.scope$',
    getLabel: () => 'Scope',
  },
  {
    name: 'Cluster attribute name label',
    pathRegex: 'activeClusterSelectionPolicy\\.clusterAttribute\\.name$',
    getLabel: () => 'Name',
  },
  {
    name: 'Not set placeholder',
    customMatcher: ({ value, path }) => {
      return (
        value === 0 &&
        new RegExp(
          '(heartbeatTimeoutSeconds|retryPolicy\\.(maximumAttempts|expirationIntervalInSeconds))$'
        ).test(path)
      );
    },
    getLabel: ({ key }) => key.replace(/InSeconds|Seconds|$/, ''), // remove seconds suffix from label as formatted duration can be minutes/hours etc.
    valueComponent: () =>
      createElement(WorkflowHistoryEventDetailsPlaceholderText),
  },
  {
    name: 'Date object as time string',
    customMatcher: ({ value }) => value instanceof Date,
    valueComponent: ({ entryValue }) => formatDate(entryValue),
  },
  {
    name: 'Tasklists as links',
    key: 'taskList',
    valueComponent: ({ entryValue, domain, cluster, eventType }) => {
      return createElement(WorkflowHistoryEventDetailsTaskListLink, {
        domain: domain,
        cluster: cluster,
        taskList: entryValue,
        handlerKind: getTaskListHandlerKindForEventType(eventType),
      });
    },
  },
  {
    name: 'Json in panels',
    pathRegex:
      '(input|result|details|failureDetails|Error|lastCompletionResult|heartbeatDetails|lastFailureDetails)$',
    showInPanels: true,
    valueComponent: WorkflowHistoryGroupDetailsJson,
  },
  {
    name: 'Duration & interval seconds',
    pathRegex: '(TimeoutSeconds|BackoffSeconds|InSeconds)$',
    getLabel: ({ key }) => key.replace(/InSeconds|Seconds|$/, ''), // remove seconds suffix from label as formatted duration can be minutes/hours etc.
    valueComponent: ({ entryValue }) =>
      formatDuration({ seconds: entryValue > 0 ? entryValue : 0, nanos: 0 }),
  },
  {
    name: 'WorkflowExecution as link',
    pathRegex:
      '(parentWorkflowExecution|externalWorkflowExecution|workflowExecution)$',
    getLabel: ({ key, value }) =>
      value?.runId
        ? key
        : key.replace(/([wW])orkflowExecution$/, '$1orkflowId'), // events that only reference a workflow id should not claim to identify a run
    valueComponent: ({ entryValue, entryKey, domain, cluster, eventType }) => {
      return createElement(WorkflowEventDetailsExecutionLink, {
        domain,
        cluster,
        workflowId: entryValue?.workflowId,
        runId: entryValue?.runId,
        opensInNewTab:
          entryKey === 'workflowExecution' &&
          Boolean(eventType?.startsWith('ChildWorkflowExecution')),
      });
    },
  },
  {
    name: 'RunIds as link',
    pathRegex:
      '(firstExecutionRunId|originalExecutionRunId|newExecutionRunId|continuedExecutionRunId)$',
    valueComponent: ({ entryValue, domain, cluster, workflowId }) => {
      return createElement(WorkflowEventDetailsExecutionLink, {
        domain,
        cluster,
        workflowId,
        runId: entryValue,
      });
    },
  },
  {
    name: 'Retry config attempt as retryAttempt',
    key: 'attempt',
    getLabel: () => 'retryAttempt',
  },
  {
    name: 'Cron schedule with description',
    key: 'cronSchedule',
    valueComponent: ({ entryValue }) =>
      createElement(CronScheduleWithDescription, { cronSchedule: entryValue }),
  },
] as const satisfies EventDetailsConfig[];

export default workflowHistoryEventGroupDetailsConfig;

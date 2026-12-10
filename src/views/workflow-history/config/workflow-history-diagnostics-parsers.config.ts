import { createElement } from 'react';

import WorkflowHistoryEventDiagnosticsDuration from '../workflow-history-event-diagnostics-duration/workflow-history-event-diagnostics-duration';
import { DIAGNOSTICS_DURATION_METADATA_KEYS } from '../workflow-history-event-diagnostics-duration/workflow-history-event-diagnostics-duration.constants';
import WorkflowHistoryEventDiagnosticsJson from '../workflow-history-event-diagnostics-json/workflow-history-event-diagnostics-json';
import WorkflowHistoryEventDiagnosticsPlaceholderText from '../workflow-history-event-diagnostics-placeholder-text/workflow-history-event-diagnostics-placeholder-text';
import WorkflowHistoryEventDiagnosticsRootCauses from '../workflow-history-event-diagnostics-root-causes/workflow-history-event-diagnostics-root-causes';
import { ROOT_CAUSES_METADATA_KEY } from '../workflow-history-event-diagnostics-root-causes/workflow-history-event-diagnostics-root-causes.constants';
import { type WorkflowHistoryEventDiagnosticsParser } from '../workflow-history-event-diagnostics-table/workflow-history-event-diagnostics-table.types';

const workflowHistoryDiagnosticsParsersConfig: Array<WorkflowHistoryEventDiagnosticsParser> =
  [
    {
      name: 'Root causes with nested metadata',
      matcher: (key, value) =>
        key === ROOT_CAUSES_METADATA_KEY && Array.isArray(value),
      renderValue: WorkflowHistoryEventDiagnosticsRootCauses,
      forceWrap: true,
    },
    {
      name: 'Duration metadata in nanoseconds',
      matcher: (key, value) =>
        DIAGNOSTICS_DURATION_METADATA_KEYS.some(
          (durationKey) => durationKey === key
        ) &&
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0,
      renderValue: WorkflowHistoryEventDiagnosticsDuration,
    },
    {
      name: 'Any object as JSON',
      matcher: (_, value) => value !== null && typeof value === 'object',
      renderValue: WorkflowHistoryEventDiagnosticsJson,
      forceWrap: true,
    },
    {
      name: 'Hidden null/undefined values',
      matcher: (_, value) => value === null || value === undefined,
      hide: true,
    },
    {
      name: 'Placeholder for empty string values',
      matcher: (_, value) => value === '',
      renderValue: () =>
        createElement(WorkflowHistoryEventDiagnosticsPlaceholderText, {
          placeholderText: 'Empty',
        }),
    },
  ] as const;

export default workflowHistoryDiagnosticsParsersConfig;

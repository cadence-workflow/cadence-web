import { type VirtuosoHandle } from 'react-virtuoso';

import { type WorkflowExecutionCloseStatus } from '@/__generated__/proto-ts/uber/cadence/api/v1/WorkflowExecutionCloseStatus';
import {
  type PageQueryParamSetter,
  type PageQueryParamValues,
} from '@/hooks/use-page-query-params/use-page-query-params.types';
import { type Props as WorkflowHistoryExportJsonButtonProps } from '@/views/workflow-history/workflow-history-export-json-button/workflow-history-export-json-button.types';

import type workflowPageQueryParamsConfig from '../../workflow-page/config/workflow-page-query-params.config';
import {
  type HistoryEventsGroup,
  type Props as WorkflowHistoryProps,
} from '../workflow-history.types';

type WorkflowPageQueryParamsConfig = typeof workflowPageQueryParamsConfig;

export type WorkflowHistoryGroupMode = 'grouped' | 'ungrouped';

type PageFiltersProps = {
  resetAllFilters: () => void;
  activeFiltersCount: number;
  queryParams: PageQueryParamValues<WorkflowPageQueryParamsConfig>;
  setQueryParams: PageQueryParamSetter<WorkflowPageQueryParamsConfig>;
};

export type Props = {
  isUngroupedHistoryViewEnabled: boolean;
  onClickGroupModeToggle: () => void;
  wfHistoryRequestArgs: WorkflowHistoryExportJsonButtonProps;
  pageFiltersProps: PageFiltersProps;
  isStickyEnabled?: boolean;
  eventGroupsEntries: Array<[string, HistoryEventsGroup]>;
  workflowStartTimeMs: number | null;
  workflowCloseTimeMs?: number | null;
  workflowCloseStatus?: WorkflowExecutionCloseStatus | null;
  selectedEventId?: string;
  onClickShowInTable: (eventId: string) => void;
  decodedPageUrlParams: WorkflowHistoryProps['params'];
  isTimelineShown: boolean;
  setIsTimelineShown: React.Dispatch<React.SetStateAction<boolean>>;
  timelineVirtuosoRef: React.RefObject<VirtuosoHandle | null>;
  timelineItemToHighlightId?: string;
  getIsDiagnosticsIssueExpanded: (issueExpansionId: string) => boolean;
  toggleIsDiagnosticsIssueExpanded: (issueExpansionId: string) => void;
};

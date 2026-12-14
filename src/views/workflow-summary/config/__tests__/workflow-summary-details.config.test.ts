import { type ActiveClusterSelectionPolicy } from '@/__generated__/proto-ts/uber/cadence/api/v1/ActiveClusterSelectionPolicy';
import { type HistoryEvent } from '@/__generated__/proto-ts/uber/cadence/api/v1/HistoryEvent';
import { startWorkflowExecutionEvent } from '@/views/workflow-history/__fixtures__/workflow-history-single-events';

import { type WorkflowSummaryFieldArgs } from '../../workflow-summary-details/workflow-summary-details.types';
import workflowSummaryDetailsConfig from '../workflow-summary-details.config';

function getArgs(
  activeClusterSelectionPolicy: ActiveClusterSelectionPolicy | null
): WorkflowSummaryFieldArgs {
  const firstEvent = {
    ...startWorkflowExecutionEvent,
    workflowExecutionStartedEventAttributes: {
      ...startWorkflowExecutionEvent.workflowExecutionStartedEventAttributes,
      activeClusterSelectionPolicy,
    },
  } as HistoryEvent;

  return { firstEvent } as WorkflowSummaryFieldArgs;
}

function getEntry(key: string) {
  const entry = workflowSummaryDetailsConfig.find((e) => e.key === key);
  if (!entry) {
    throw new Error(`No summary entry with key ${key}`);
  }
  return entry;
}

describe('workflowSummaryDetailsConfig cluster attribute', () => {
  const scopeEntry = getEntry('clusterAttributeScope');
  const nameEntry = getEntry('clusterAttributeName');

  it('should show the scope and name of a populated cluster attribute', () => {
    const args = getArgs({
      clusterAttribute: { scope: 'region', name: 'us-east' },
    });

    expect(scopeEntry.getLabel()).toBe('Cluster attribute scope');
    expect(nameEntry.getLabel()).toBe('Cluster attribute name');
    expect(scopeEntry.hide?.(args)).toBe(false);
    expect(nameEntry.hide?.(args)).toBe(false);
    expect(
      (scopeEntry.valueComponent as (a: WorkflowSummaryFieldArgs) => unknown)(
        args
      )
    ).toBe('region');
    expect(
      (nameEntry.valueComponent as (a: WorkflowSummaryFieldArgs) => unknown)(
        args
      )
    ).toBe('us-east');
  });

  it('should hide both entries when no policy or cluster attribute is set', () => {
    [getArgs(null), getArgs({ clusterAttribute: null })].forEach((args) => {
      expect(scopeEntry.hide?.(args)).toBe(true);
      expect(nameEntry.hide?.(args)).toBe(true);
    });
  });

  it('should hide both entries when the cluster attribute is partially populated', () => {
    [
      getArgs({ clusterAttribute: { scope: 'region', name: '' } }),
      getArgs({ clusterAttribute: { scope: '', name: 'us-east' } }),
    ].forEach((args) => {
      expect(scopeEntry.hide?.(args)).toBe(true);
      expect(nameEntry.hide?.(args)).toBe(true);
    });
  });
});

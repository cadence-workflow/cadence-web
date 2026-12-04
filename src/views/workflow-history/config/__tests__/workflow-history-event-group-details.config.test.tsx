import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import { type EventDetailsValueComponentProps } from '../../workflow-history-event-details/workflow-history-event-details.types';
import workflowHistoryEventGroupDetailsConfig from '../workflow-history-event-group-details.config';

jest.mock(
  '@/views/shared/workflow-event-details-execution-link/workflow-event-details-execution-link',
  () =>
    jest.fn(
      ({
        domain,
        cluster,
        workflowId,
        runId,
        openInNewTab,
      }: {
        domain: string;
        cluster: string;
        workflowId: string;
        runId: string;
        openInNewTab?: boolean;
      }) => (
        <div data-testid="execution-link">
          {JSON.stringify({ domain, cluster, workflowId, runId, openInNewTab })}
        </div>
      )
    )
);

describe('workflowHistoryEventGroupDetailsConfig', () => {
  describe('WorkflowExecution as link', () => {
    it.each([
      'ChildWorkflowExecutionStarted',
      'ChildWorkflowExecutionCompleted',
      'ChildWorkflowExecutionFailed',
      'ChildWorkflowExecutionCanceled',
      'ChildWorkflowExecutionTimedOut',
      'ChildWorkflowExecutionTerminated',
    ])(
      'opens the child workflow execution in a new tab for %s',
      (eventType) => {
        setup({
          configName: 'WorkflowExecution as link',
          entryKey: 'workflowExecution',
          entryValue: { workflowId: 'child-wf', runId: 'child-run' },
          eventType,
        });

        expect(getRenderedLinkProps()).toEqual({
          domain: 'test-domain',
          cluster: 'test-cluster',
          workflowId: 'child-wf',
          runId: 'child-run',
          openInNewTab: true,
        });
      }
    );

    it.each([
      {
        entryKey: 'parentWorkflowExecution',
        eventType: 'WorkflowExecutionStarted',
      },
      {
        entryKey: 'externalWorkflowExecution',
        eventType: 'WorkflowExecutionCancelRequested',
      },
      {
        entryKey: 'workflowExecution',
        eventType: 'SignalExternalWorkflowExecutionInitiated',
      },
      {
        entryKey: 'workflowExecution',
        eventType: 'RequestCancelExternalWorkflowExecutionInitiated',
      },
      {
        entryKey: 'workflowExecution',
        eventType: undefined,
      },
    ])(
      'keeps $entryKey for $eventType in the same tab',
      ({ entryKey, eventType }) => {
        setup({
          configName: 'WorkflowExecution as link',
          entryKey,
          entryValue: { workflowId: 'other-wf', runId: 'other-run' },
          eventType,
        });

        expect(getRenderedLinkProps()).toMatchObject({
          workflowId: 'other-wf',
          runId: 'other-run',
          openInNewTab: false,
        });
      }
    );
  });

  describe('RunIds as link', () => {
    it('keeps continuation run links in the same tab', () => {
      setup({
        configName: 'RunIds as link',
        entryKey: 'newExecutionRunId',
        entryValue: 'new-run',
        eventType: 'WorkflowExecutionContinuedAsNew',
      });

      expect(getRenderedLinkProps()).toEqual({
        domain: 'test-domain',
        cluster: 'test-cluster',
        workflowId: 'test-workflow',
        runId: 'new-run',
      });
    });
  });
});

function getRenderedLinkProps() {
  return JSON.parse(screen.getByTestId('execution-link').textContent ?? '');
}

function setup({
  configName,
  entryKey,
  entryValue,
  eventType,
}: {
  configName: string;
  entryKey: string;
  entryValue: unknown;
  eventType?: string;
}) {
  const config = workflowHistoryEventGroupDetailsConfig.find(
    ({ name }) => name === configName
  );
  if (!config || !('valueComponent' in config)) {
    throw new Error(`Config "${configName}" with a valueComponent not found`);
  }

  const ValueComponent =
    config.valueComponent as React.ComponentType<EventDetailsValueComponentProps>;

  render(
    <ValueComponent
      entryKey={entryKey}
      entryPath={entryKey}
      entryValue={entryValue}
      eventType={eventType}
      domain="test-domain"
      cluster="test-cluster"
      workflowId="test-workflow"
      runId="test-run"
    />
  );
}

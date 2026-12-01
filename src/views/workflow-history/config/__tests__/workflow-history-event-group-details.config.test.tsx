import { createElement } from 'react';

import { render, screen } from '@/test-utils/rtl';

import { type EventDetailsConfig } from '../../workflow-history-event-details/workflow-history-event-details.types';
import workflowHistoryEventGroupDetailsConfig from '../workflow-history-event-group-details.config';

const executionLinkConfig = workflowHistoryEventGroupDetailsConfig.find(
  (config) => config.name === 'WorkflowExecution as link'
) as EventDetailsConfig | undefined;

describe('WorkflowExecution as link config', () => {
  if (!executionLinkConfig || !executionLinkConfig.valueComponent) {
    throw new Error('WorkflowExecution as link config not found');
  }

  const ValueComponent = executionLinkConfig.valueComponent;

  const baseProps = {
    entryValue: { workflowId: 'wfId', runId: 'runId' },
    entryPath: '',
    entryKey: 'workflowExecution',
    domain: 'testDomain',
    cluster: 'testCluster',
    workflowId: 'parentWfId',
    runId: 'testRunId',
  };

  const childWorkflowEventTypes = [
    'ChildWorkflowExecutionStarted',
    'ChildWorkflowExecutionCompleted',
    'ChildWorkflowExecutionFailed',
    'ChildWorkflowExecutionCanceled',
    'ChildWorkflowExecutionTimedOut',
    'ChildWorkflowExecutionTerminated',
  ];

  describe('should open in new tab for child workflow execution events', () => {
    childWorkflowEventTypes.forEach((eventType) => {
      it(`opens in new tab for ${eventType}`, () => {
        render(
          createElement(ValueComponent, {
            ...baseProps,
            eventType,
          })
        );

        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      });
    });
  });

  it('should not open in new tab for parentWorkflowExecution', () => {
    render(
      createElement(ValueComponent, {
        ...baseProps,
        entryKey: 'parentWorkflowExecution',
        entryPath: 'parentWorkflowExecution',
        eventType: 'WorkflowExecutionStarted',
      })
    );

    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target', '_blank');
  });

  it('should not open in new tab for externalWorkflowExecution', () => {
    render(
      createElement(ValueComponent, {
        ...baseProps,
        entryKey: 'externalWorkflowExecution',
        entryPath: 'externalWorkflowExecution',
        eventType: 'ExternalWorkflowExecutionSignaled',
      })
    );

    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target', '_blank');
  });

  it('should not open in new tab for signalExternalWorkflowExecution', () => {
    render(
      createElement(ValueComponent, {
        ...baseProps,
        entryKey: 'workflowExecution',
        entryPath: 'workflowExecution',
        eventType: 'SignalExternalWorkflowExecutionInitiated',
      })
    );

    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target', '_blank');
  });

  it('should not open in new tab for requestCancelExternalWorkflowExecution', () => {
    render(
      createElement(ValueComponent, {
        ...baseProps,
        entryKey: 'workflowExecution',
        entryPath: 'workflowExecution',
        eventType: 'RequestCancelExternalWorkflowExecutionInitiated',
      })
    );

    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target', '_blank');
  });

  it('should not open in new tab when eventType is undefined', () => {
    render(
      createElement(ValueComponent, {
        ...baseProps,
        eventType: undefined,
      })
    );

    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target', '_blank');
  });

  it('should not open in new tab for continuation run links', () => {
    render(
      createElement(ValueComponent, {
        ...baseProps,
        entryKey: 'workflowExecution',
        entryPath: 'workflowExecution',
        eventType: 'WorkflowExecutionContinuedAsNew',
      })
    );

    const link = screen.getByRole('link');
    expect(link).not.toHaveAttribute('target', '_blank');
  });
});

import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import workflowHistoryEventGroupDetailsConfig from '../workflow-history-event-group-details.config';

const executionLinkConfig = workflowHistoryEventGroupDetailsConfig.find(
  (config) => config.name === 'WorkflowExecution as link'
);

function renderExecutionLink(eventType: string) {
  const ValueComponent = executionLinkConfig?.valueComponent;
  if (!ValueComponent)
    throw new Error('WorkflowExecution as link has no component');

  render(
    <ValueComponent
      entryKey="workflowExecution"
      entryPath="workflowExecution"
      entryValue={{ workflowId: 'child-workflow-id', runId: 'child-run-id' }}
      eventType={eventType}
      domain="mock-domain"
      cluster="mock-cluster"
      workflowId="parent-workflow-id"
      runId="parent-run-id"
    />
  );
}

describe('workflow-history-event-group-details config, WorkflowExecution as link', () => {
  it('opens a child workflow execution in a new tab', () => {
    renderExecutionLink('ChildWorkflowExecutionStarted');

    const link = screen.getByRole('link', {
      name: 'child-run-id (opens in a new tab)',
    });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute(
      'href',
      '/domains/mock-domain/mock-cluster/workflows/child-workflow-id/child-run-id'
    );
  });

  it.each([
    'WorkflowExecutionStarted',
    'ExternalWorkflowExecutionSignaled',
    'WorkflowExecutionContinuedAsNew',
  ])('keeps the %s link in the current tab', (eventType) => {
    renderExecutionLink(eventType);

    const link = screen.getByRole('link', { name: 'child-run-id' });
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });
});

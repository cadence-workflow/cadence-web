import React from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs';
import { styled as createStyled, type Theme } from 'baseui';
import { type StyleObject } from 'styletron-react';

import WorkflowEventDetailsExecutionLink from './workflow-event-details-execution-link';

const Container = createStyled(
  'div',
  ({ $theme }: { $theme: Theme }): StyleObject => ({
    display: 'flex',
    flexDirection: 'column',
    gap: $theme.sizing.scale600,
    padding: $theme.sizing.scale600,
  })
);

const Label = createStyled(
  'div',
  ({ $theme }: { $theme: Theme }): StyleObject => ({
    ...$theme.typography.LabelSmall,
    color: $theme.colors.contentSecondary,
  })
);

const meta = {
  title: 'Views/Shared/WorkflowEventDetailsExecutionLink',
  component: WorkflowEventDetailsExecutionLink,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    domain: 'test-domain',
    cluster: 'test-cluster',
    workflowId: 'child-workflow-id',
    runId: 'child-run-123',
  },
} satisfies Meta<typeof WorkflowEventDetailsExecutionLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {
  render: () => (
    <Container>
      <Label>Child workflow link (opens in new tab)</Label>
      <WorkflowEventDetailsExecutionLink
        domain="test-domain"
        cluster="test-cluster"
        opensInNewTab={true}
        runId="child-run-123"
        workflowId="child-workflow-id"
      />

      <Label>Parent workflow link (same tab)</Label>
      <WorkflowEventDetailsExecutionLink
        domain="test-domain"
        cluster="test-cluster"
        opensInNewTab={false}
        runId="parent-run-456"
        workflowId="parent-workflow-id"
      />

      <Label>External workflow link (same tab)</Label>
      <WorkflowEventDetailsExecutionLink
        domain="test-domain"
        cluster="test-cluster"
        opensInNewTab={false}
        runId="external-run-789"
        workflowId="external-workflow-id"
      />

      <Label>Search link (same tab, no runId)</Label>
      <WorkflowEventDetailsExecutionLink
        domain="test-domain"
        cluster="test-cluster"
        opensInNewTab={true}
        runId=""
        workflowId="search-workflow-id"
      />
    </Container>
  ),
};

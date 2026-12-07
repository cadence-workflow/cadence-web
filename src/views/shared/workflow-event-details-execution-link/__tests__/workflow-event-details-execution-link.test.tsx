import React from 'react';

import omit from 'lodash/omit';
import pick from 'lodash/pick';

import { screen, render } from '@/test-utils/rtl';

import WorkflowEventDetailsExecutionLink from '../workflow-event-details-execution-link';

describe('WorkflowEventDetailsExecutionLink', () => {
  const props = {
    runId: 'testRunId',
    workflowId: 'testWorkflowId',
    cluster: 'testCluster',
    domain: 'testDomain',
  };

  it('should render the link with correct workflow run link', () => {
    render(<WorkflowEventDetailsExecutionLink {...props} />);

    const linkElement = screen.getByRole('link');
    expect(linkElement).toHaveAttribute(
      'href',
      `/domains/${props.domain}/${props.cluster}/workflows/${props.workflowId}/${props.runId}`
    );
  });

  it('should render runId as a the link text for workflow run link', () => {
    render(<WorkflowEventDetailsExecutionLink {...props} />);

    const linkElement = screen.getByRole('link', { name: props.runId });
    expect(linkElement).toBeInTheDocument();
  });

  it('should render the link with correct workflow search link', () => {
    render(
      <WorkflowEventDetailsExecutionLink
        domain={props.domain}
        cluster={props.cluster}
        workflowId={props.workflowId}
        runId=""
      />
    );

    const linkElement = screen.getByRole('link');
    expect(linkElement).toHaveAttribute(
      'href',
      `/domains/${props.domain}/${props.cluster}/workflows?search=${props.workflowId}&workflowId=${props.workflowId}`
    );
  });

  it('should render workflowId as a the link text for workflow search link', () => {
    render(
      <WorkflowEventDetailsExecutionLink
        domain={props.domain}
        cluster={props.cluster}
        workflowId={props.workflowId}
        runId=""
      />
    );

    const linkElement = screen.getByRole('link', { name: props.workflowId });
    expect(linkElement).toBeInTheDocument();
  });

  it('should not render link if runId and workflowId is missing', () => {
    render(
      <WorkflowEventDetailsExecutionLink
        domain={props.domain}
        cluster={props.cluster}
        workflowId=""
        runId=""
      />
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('should render disabled link with empty href if domain, cluster or workflowId is missing', () => {
    const propKeys = Object.keys(
      pick(props, ['domain', 'cluster', 'workflowId'])
    );

    propKeys.forEach((key) => {
      const { container } = render(
        // @ts-expect-error testing missing props
        <WorkflowEventDetailsExecutionLink {...omit(props, key)} />
      );
      const linkElement = container.querySelector('a');
      expect(linkElement).toHaveAttribute('href', '/');
    });
  });

  it('should open link in new tab when opensInNewTab is true', () => {
    render(
      <WorkflowEventDetailsExecutionLink {...props} opensInNewTab={true} />
    );

    const linkElement = screen.getByRole('link');
    expect(linkElement).toHaveAttribute('target', '_blank');
    expect(linkElement).toHaveAttribute('rel', 'noopener noreferrer');
    expect(linkElement).toHaveAccessibleName(/opens in a new tab/);
  });

  it('should not open link in new tab when opensInNewTab is not set', () => {
    render(<WorkflowEventDetailsExecutionLink {...props} />);

    const linkElement = screen.getByRole('link');
    expect(linkElement).not.toHaveAttribute('target', '_blank');
  });

  it('should not open in new tab for search links even when opensInNewTab is true', () => {
    render(
      <WorkflowEventDetailsExecutionLink
        domain={props.domain}
        cluster={props.cluster}
        workflowId={props.workflowId}
        runId=""
        opensInNewTab={true}
      />
    );

    const linkElement = screen.getByRole('link');
    expect(linkElement).not.toHaveAttribute('target', '_blank');
    expect(linkElement).not.toHaveAccessibleName(/opens in a new tab/);
  });

  it('should not open in new tab for disabled links even when opensInNewTab is true', () => {
    render(
      <WorkflowEventDetailsExecutionLink
        domain=""
        cluster=""
        workflowId={props.workflowId}
        runId={props.runId}
        opensInNewTab={true}
      />
    );

    const linkElement = screen.getByRole('link');
    expect(linkElement).not.toHaveAttribute('target', '_blank');
  });

  it('should encode special characters in workflow run link with opensInNewTab', () => {
    render(
      <WorkflowEventDetailsExecutionLink
        domain="test domain"
        cluster="test/cluster"
        workflowId="wf:special"
        runId="run/special"
        opensInNewTab={true}
      />
    );

    const linkElement = screen.getByRole('link');
    expect(linkElement).toHaveAttribute('target', '_blank');
    expect(linkElement).toHaveAttribute(
      'href',
      `/domains/${encodeURIComponent('test domain')}/${encodeURIComponent('test/cluster')}/workflows/${encodeURIComponent('wf:special')}/${encodeURIComponent('run/special')}`
    );
  });
});

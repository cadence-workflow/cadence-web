'use client';
import React from 'react';

import queryString from 'query-string';
import { MdOpenInNew } from 'react-icons/md';

import Link from '@/components/link/link';

import { styled } from './workflow-event-details-execution-link.styles';
import { type Props } from './workflow-event-details-execution-link.types';

export default function WorkflowEventDetailsExecutionLink({
  runId,
  workflowId,
  cluster,
  domain,
  openInNewTab = false,
}: Props) {
  const linkText = runId || workflowId;
  if (!linkText) return null;

  let href = '';
  if (domain && cluster && workflowId) {
    href = runId
      ? `/domains/${encodeURIComponent(domain)}/${encodeURIComponent(cluster)}/workflows/${encodeURIComponent(workflowId)}/${encodeURIComponent(runId)}`
      : // TODO: @assem.hafez make query params type safe
        // NOTE: workflowId is passed to both search and workflowId to support basic/advanced/visibility
        `/domains/${encodeURIComponent(domain)}/${encodeURIComponent(cluster)}/workflows?${queryString.stringify({ search: workflowId, workflowId })}`;
  }

  // Only links to a specific run open in a new tab; workflow search links keep the default behavior
  const shouldOpenInNewTab = openInNewTab && Boolean(href) && Boolean(runId);

  if (shouldOpenInNewTab) {
    return (
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontWeight: 'inherit' }}
      >
        {linkText}
        <styled.NewTabIcon aria-hidden="true">
          <MdOpenInNew />
        </styled.NewTabIcon>
        <styled.VisuallyHidden> (opens in a new tab)</styled.VisuallyHidden>
      </Link>
    );
  }

  return (
    <Link href={href} style={{ fontWeight: 'inherit' }}>
      {linkText}
    </Link>
  );
}

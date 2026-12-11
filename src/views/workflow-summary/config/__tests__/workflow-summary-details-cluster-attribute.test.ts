import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import workflowSummaryDetailsConfig from '../workflow-summary-details.config';

const clusterAttributeConfig = workflowSummaryDetailsConfig.find(
  ({ key }) => key === 'clusterAttribute'
);

describe('workflowSummaryDetailsConfig cluster attribute', () => {
  const getArgs = (clusterAttribute?: { scope?: string; name?: string } | null) =>
    ({
      firstEvent: {
        workflowExecutionStartedEventAttributes: {
          activeClusterSelectionPolicy: clusterAttribute
            ? { clusterAttribute }
            : null,
        },
      },
    }) as any;

  const renderClusterAttribute = (args: any) => {
    const ValueComponent = clusterAttributeConfig?.valueComponent;
    if (!ValueComponent) throw new Error('Cluster attribute component is missing');

    render(React.createElement(ValueComponent, args));
  };

  it('displays a populated cluster attribute', () => {
    const args = getArgs({ scope: 'region', name: 'us-east-1' });

    expect(clusterAttributeConfig?.hide?.(args)).toBe(false);
    renderClusterAttribute(args);

    expect(screen.getByText('Scope: region, Name: us-east-1')).toBeInTheDocument();
  });

  it('hides the row when the policy is absent', () => {
    const args = getArgs(null);

    expect(clusterAttributeConfig?.hide?.(args)).toBe(true);
    renderClusterAttribute(args);

    expect(screen.queryByText(/Scope:|Name:/)).not.toBeInTheDocument();
  });

  it.each([
    [{ scope: 'region' }],
    [{ name: 'us-east-1' }],
    [{}],
  ])(
    'hides the row when the attribute is partially populated: %o',
    (attribute) => {
      const args = getArgs(attribute);

      expect(clusterAttributeConfig?.hide?.(args)).toBe(true);
      renderClusterAttribute(args);

      expect(screen.queryByText(/Scope:|Name:/)).not.toBeInTheDocument();
    }
  );
});

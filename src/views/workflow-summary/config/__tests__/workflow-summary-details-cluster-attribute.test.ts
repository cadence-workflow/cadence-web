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
    }) as Parameters<NonNullable<typeof clusterAttributeConfig>['valueComponent']>[0];

  it('displays a populated cluster attribute', () => {
    const args = getArgs({ scope: 'region', name: 'us-east-1' });

    expect(clusterAttributeConfig?.hide?.(args)).toBe(false);
    expect(clusterAttributeConfig?.valueComponent(args)).toBe(
      'Scope: region, Name: us-east-1'
    );
  });

  it('hides the row when the policy is absent', () => {
    const args = getArgs(null);

    expect(clusterAttributeConfig?.hide?.(args)).toBe(true);
    expect(clusterAttributeConfig?.valueComponent(args)).toBeUndefined();
  });

  it.each([
    [{ scope: 'region' }],
    [{ name: 'us-east-1' }],
    [{}],
  ])('hides the row when the attribute is partially populated: %o', (attribute) => {
    const args = getArgs(attribute);

    expect(clusterAttributeConfig?.hide?.(args)).toBe(true);
    expect(clusterAttributeConfig?.valueComponent(args)).toBeUndefined();
  });
});

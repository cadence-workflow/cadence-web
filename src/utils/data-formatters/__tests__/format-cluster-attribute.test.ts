import formatClusterAttribute from '../format-cluster-attribute';

describe('formatClusterAttribute', () => {
  it('should return the scope and name of a populated cluster attribute', () => {
    expect(
      formatClusterAttribute({
        clusterAttribute: { scope: 'region', name: 'us-east' },
      })
    ).toEqual({ scope: 'region', name: 'us-east' });
  });

  it('should return null when the policy is null or undefined', () => {
    expect(formatClusterAttribute(null)).toBeNull();
    expect(formatClusterAttribute(undefined)).toBeNull();
  });

  it('should return null when the policy has no cluster attribute', () => {
    expect(formatClusterAttribute({ clusterAttribute: null })).toBeNull();
  });

  it('should return null when the scope or the name is empty', () => {
    expect(
      formatClusterAttribute({
        clusterAttribute: { scope: '', name: 'us-east' },
      })
    ).toBeNull();
    expect(
      formatClusterAttribute({
        clusterAttribute: { scope: 'region', name: '' },
      })
    ).toBeNull();
  });
});

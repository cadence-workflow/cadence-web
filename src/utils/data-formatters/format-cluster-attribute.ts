import { type ActiveClusterSelectionPolicy } from '@/__generated__/proto-ts/uber/cadence/api/v1/ActiveClusterSelectionPolicy';

const formatClusterAttribute = (
  activeClusterSelectionPolicy: ActiveClusterSelectionPolicy | null | undefined
) => {
  const { scope, name } = activeClusterSelectionPolicy?.clusterAttribute ?? {};

  // A cluster attribute is only meaningful with both parts set
  if (!scope || !name) {
    return null;
  }

  return { scope, name };
};

export default formatClusterAttribute;

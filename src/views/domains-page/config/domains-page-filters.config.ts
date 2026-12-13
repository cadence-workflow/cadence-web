import { type DomainsPageFilterConfig } from '../domains-page-filters/domains-page-filters.types';
import DomainsPageFiltersClusterName from '../domains-page-filters-cluster-name/domains-page-filters-cluster-name';
import { type DomainsPageFiltersClusterNameValue } from '../domains-page-filters-cluster-name/domains-page-filters-cluster-name.types';
import DomainsPageFilterDeprecated from '../domains-page-filters-deprecated/domains-page-filters-deprecated';
import { type DomainsPageFiltersDeprecatedValue } from '../domains-page-filters-deprecated/domains-page-filters-deprecated.types';

import type domainsPageQueryParamsConfig from './domains-page-query-params.config';

const domainsPageFiltersConfig: [
  DomainsPageFilterConfig<
    typeof domainsPageQueryParamsConfig,
    DomainsPageFiltersClusterNameValue
  >,
  DomainsPageFilterConfig<
    typeof domainsPageQueryParamsConfig,
    DomainsPageFiltersDeprecatedValue
  >,
] = [
  {
    id: 'clusterName',
    filterFunc: (domain, queryParams) =>
      !queryParams.clusterNames?.length ||
      domain.clusters.some(({ clusterName }) =>
        queryParams.clusterNames?.includes(clusterName)
      ),
    getValue: (v) => ({ clusterNames: v.clusterNames }),
    formatValue: (v) => v,
    component: DomainsPageFiltersClusterName,
  },
  {
    id: 'showDeprecated',
    filterFunc: (domain, queryParams) =>
      queryParams.showDeprecated
        ? true
        : domain.status === 'DOMAIN_STATUS_REGISTERED',
    getValue: (v) => ({ showDeprecated: v.showDeprecated }),
    formatValue: (v) => ({
      showDeprecated: v.showDeprecated
        ? v.showDeprecated.toString()
        : undefined,
    }),
    component: DomainsPageFilterDeprecated,
    mini: true,
    deductFilteredResultFromTotal: true,
  },
] as const;

export default domainsPageFiltersConfig;

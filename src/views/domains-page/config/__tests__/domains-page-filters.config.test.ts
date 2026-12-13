import getPageQueryParamsValues from '@/hooks/use-page-query-params/helpers/get-page-query-params-values';
import getUpdatedUrlSearch from '@/hooks/use-page-query-params/helpers/get-updated-url-search';

import { getDomainObj } from '../../__fixtures__/domains';
import { mockDomainsPageQueryParamsValues } from '../../__fixtures__/domains-page-query-params';
import domainsPageFiltersConfig from '../domains-page-filters.config';
import domainsPageQueryParamsConfig from '../domains-page-query-params.config';

jest.mock(
  '../../domains-page-filters-cluster-name/domains-page-filters-cluster-name',
  () => jest.fn()
);
jest.mock(
  '../../domains-page-filters-deprecated/domains-page-filters-deprecated',
  () => jest.fn()
);

const mockPageCtx = {
  pageConfig: { CLUSTERS_PUBLIC: [] },
};

const clusterNameFilter = domainsPageFiltersConfig.find(
  ({ id }) => id === 'clusterName'
)!;

const domainInClusters12 = getDomainObj({
  id: 'domain-1',
  name: 'domain-1',
  clusters: [{ clusterName: 'cluster-1' }, { clusterName: 'cluster-2' }],
});

const domainInCluster3 = getDomainObj({
  id: 'domain-2',
  name: 'domain-2',
  clusters: [{ clusterName: 'cluster-3' }],
});

describe('domainsPageFiltersConfig: clusterName', () => {
  it('keeps every domain when no cluster is selected', () => {
    [undefined, []].forEach((clusterNames) => {
      const queryParams = { ...mockDomainsPageQueryParamsValues, clusterNames };

      expect(
        clusterNameFilter.filterFunc(
          domainInClusters12,
          queryParams,
          mockPageCtx
        )
      ).toBe(true);
      expect(
        clusterNameFilter.filterFunc(domainInCluster3, queryParams, mockPageCtx)
      ).toBe(true);
    });
  });

  it('keeps domains in any of the selected clusters', () => {
    const queryParams = {
      ...mockDomainsPageQueryParamsValues,
      clusterNames: ['cluster-2', 'cluster-3'],
    };

    expect(
      clusterNameFilter.filterFunc(domainInClusters12, queryParams, mockPageCtx)
    ).toBe(true);
    expect(
      clusterNameFilter.filterFunc(domainInCluster3, queryParams, mockPageCtx)
    ).toBe(true);
  });

  it('drops domains in none of the selected clusters', () => {
    const queryParams = {
      ...mockDomainsPageQueryParamsValues,
      clusterNames: ['cluster-1'],
    };

    expect(
      clusterNameFilter.filterFunc(domainInClusters12, queryParams, mockPageCtx)
    ).toBe(true);
    expect(
      clusterNameFilter.filterFunc(domainInCluster3, queryParams, mockPageCtx)
    ).toBe(false);
  });
});

describe('domainsPageQueryParamsConfig: clusterNames', () => {
  it('reads a single cluster from an existing URL', () => {
    expect(
      getPageQueryParamsValues(domainsPageQueryParamsConfig, { c: 'cluster-1' })
        .clusterNames
    ).toEqual(['cluster-1']);
  });

  it('reads several clusters from the URL', () => {
    expect(
      getPageQueryParamsValues(domainsPageQueryParamsConfig, {
        c: ['cluster-1', 'cluster-2'],
      }).clusterNames
    ).toEqual(['cluster-1', 'cluster-2']);
  });

  it('reads no cluster when the param is missing', () => {
    expect(
      getPageQueryParamsValues(domainsPageQueryParamsConfig, {}).clusterNames
    ).toBeUndefined();
  });

  it('writes each selected cluster to the URL and removes it when cleared', () => {
    expect(
      getUpdatedUrlSearch(
        domainsPageQueryParamsConfig,
        { clusterNames: ['cluster-1', 'cluster-2'] },
        's=test'
      )
    ).toBe('s=test&c=cluster-1&c=cluster-2');

    expect(
      getUpdatedUrlSearch(
        domainsPageQueryParamsConfig,
        { clusterNames: undefined },
        's=test&c=cluster-1&c=cluster-2'
      )
    ).toBe('s=test');
  });
});

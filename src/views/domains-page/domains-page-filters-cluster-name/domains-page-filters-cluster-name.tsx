'use client';
import React, { useContext, useMemo } from 'react';

import MultiSelectFilter from '@/components/multi-select-filter/multi-select-filter';
import { type PageFilterComponentProps } from '@/components/page-filters/page-filters.types';
import useStyletronClasses from '@/hooks/use-styletron-classes';

import { DomainsPageContext } from '../domains-page-context-provider/domains-page-context-provider';

import { cssStyles } from './domains-page-filters-cluster-name.styles';
import { type DomainsPageFiltersClusterNameValue } from './domains-page-filters-cluster-name.types';

function DomainsPageFiltersClusterName({
  value,
  setValue,
}: PageFilterComponentProps<DomainsPageFiltersClusterNameValue>) {
  const { cls } = useStyletronClasses(cssStyles);

  const pageCtx = useContext(DomainsPageContext);
  const { CLUSTERS_PUBLIC } = pageCtx.pageConfig;

  const clustersLabelMap = useMemo(
    () =>
      Object.fromEntries(
        CLUSTERS_PUBLIC.map(({ clusterName }) => [clusterName, clusterName])
      ),
    [CLUSTERS_PUBLIC]
  );

  return (
    <div className={cls.selectFilterContainer}>
      <MultiSelectFilter<string>
        label="Clusters"
        placeholder="Show all clusters"
        values={value.clusterNames ?? []}
        onChangeValues={(clusterNames) =>
          setValue({
            clusterNames: clusterNames.length > 0 ? clusterNames : undefined,
          })
        }
        optionsLabelMap={clustersLabelMap}
      />
    </div>
  );
}

export default DomainsPageFiltersClusterName;

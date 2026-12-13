import React from 'react';

import { render, screen, userEvent } from '@/test-utils/rtl';

import { type Props as MultiSelectFilterProps } from '@/components/multi-select-filter/multi-select-filter.types';

import { DomainsPageContext } from '../../domains-page-context-provider/domains-page-context-provider';
import DomainsPageFiltersClusterName from '../domains-page-filters-cluster-name';
import { type DomainsPageFiltersClusterNameValue } from '../domains-page-filters-cluster-name.types';

jest.mock(
  '@/components/multi-select-filter/multi-select-filter',
  () =>
    function MockMultiSelectFilter({
      label,
      placeholder,
      values,
      onChangeValues,
      optionsLabelMap,
    }: MultiSelectFilterProps<string>) {
      return (
        <div>
          <div>{label}</div>
          <div>{placeholder}</div>
          <div data-testid="selected-clusters">{values.join(',')}</div>
          <div data-testid="cluster-options">
            {Object.keys(optionsLabelMap).join(',')}
          </div>
          <button onClick={() => onChangeValues(['cluster-1', 'cluster-3'])}>
            Select two clusters
          </button>
          <button onClick={() => onChangeValues([])}>Clear clusters</button>
        </div>
      );
    }
);

const MOCK_CLUSTERS = [
  { clusterName: 'cluster-1' },
  { clusterName: 'cluster-2' },
  { clusterName: 'cluster-3' },
];

describe(DomainsPageFiltersClusterName.name, () => {
  it('offers every public cluster as an option', () => {
    setup({ clusterNames: undefined });

    expect(screen.getByText('Clusters')).toBeInTheDocument();
    expect(screen.getByText('Show all clusters')).toBeInTheDocument();
    expect(screen.getByTestId('cluster-options')).toHaveTextContent(
      'cluster-1,cluster-2,cluster-3'
    );
    expect(screen.getByTestId('selected-clusters')).toBeEmptyDOMElement();
  });

  it('shows all selected clusters', () => {
    setup({ clusterNames: ['cluster-1', 'cluster-2'] });

    expect(screen.getByTestId('selected-clusters')).toHaveTextContent(
      'cluster-1,cluster-2'
    );
  });

  it('sets every selected cluster', async () => {
    const { user, mockSetValue } = setup({ clusterNames: undefined });

    await user.click(screen.getByText('Select two clusters'));

    expect(mockSetValue).toHaveBeenCalledWith({
      clusterNames: ['cluster-1', 'cluster-3'],
    });
  });

  it('clears the filter when no cluster is selected', async () => {
    const { user, mockSetValue } = setup({ clusterNames: ['cluster-1'] });

    await user.click(screen.getByText('Clear clusters'));

    expect(mockSetValue).toHaveBeenCalledWith({ clusterNames: undefined });
  });
});

function setup(value: DomainsPageFiltersClusterNameValue) {
  const user = userEvent.setup();
  const mockSetValue = jest.fn();

  const renderResult = render(
    <DomainsPageContext.Provider
      value={{ pageConfig: { CLUSTERS_PUBLIC: MOCK_CLUSTERS } }}
    >
      <DomainsPageFiltersClusterName value={value} setValue={mockSetValue} />
    </DomainsPageContext.Provider>
  );

  return { ...renderResult, user, mockSetValue };
}

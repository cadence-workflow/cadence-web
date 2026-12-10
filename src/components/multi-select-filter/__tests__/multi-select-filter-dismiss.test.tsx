import React, { useState } from 'react';

import { render, screen, userEvent, waitFor } from '@/test-utils/rtl';

import MultiSelectFilter from '../multi-select-filter';

const MOCK_OPTIONS_LABEL_MAP = {
  opt1: 'Option 1',
  opt2: 'Option 2',
  opt3: 'Option 3',
} as const;

type MockOption = keyof typeof MOCK_OPTIONS_LABEL_MAP;

describe(`${MultiSelectFilter.name} dropdown dismissal`, () => {
  it('commits the pending selection when clicking outside and keeps it on reopen', async () => {
    const { user, mockOnChangeValues } = setup();

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByLabelText('Option 1'));
    await user.click(document.body);

    await waitFor(() =>
      expect(screen.queryByText('Select All')).not.toBeInTheDocument()
    );
    expect(mockOnChangeValues).toHaveBeenCalledTimes(1);
    expect(mockOnChangeValues).toHaveBeenCalledWith(['opt1']);

    // The applied value is rendered as a tag
    expect(screen.getByText('Option 1')).toBeInTheDocument();

    // Reopening the dropdown shows the applied selection
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByLabelText('Option 1')).toBeChecked();
  });

  it('commits the pending selection when pressing Escape', async () => {
    const { user, mockOnChangeValues } = setup();

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByLabelText('Option 1'));
    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByText('Select All')).not.toBeInTheDocument()
    );
    expect(mockOnChangeValues).toHaveBeenCalledTimes(1);
    expect(mockOnChangeValues).toHaveBeenCalledWith(['opt1']);
  });

  it('discards the pending selection when Cancel is clicked', async () => {
    const { user, mockOnChangeValues } = setup();

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByLabelText('Option 1'));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await waitFor(() =>
      expect(screen.queryByText('Select All')).not.toBeInTheDocument()
    );
    expect(mockOnChangeValues).not.toHaveBeenCalled();

    // Reopening the dropdown shows the previous (empty) selection
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByLabelText('Option 1')).not.toBeChecked();
  });

  it('commits exactly once when Apply is clicked', async () => {
    const { user, mockOnChangeValues } = setup();

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByLabelText('Option 1'));
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    expect(mockOnChangeValues).toHaveBeenCalledTimes(1);
    expect(mockOnChangeValues).toHaveBeenCalledWith(['opt1']);

    // Closing after Apply (and clicking outside afterwards) does not commit again
    await waitFor(() =>
      expect(screen.queryByText('Select All')).not.toBeInTheDocument()
    );
    await user.click(document.body);
    expect(mockOnChangeValues).toHaveBeenCalledTimes(1);
  });
});

function StatefulMultiSelectFilter({
  onChangeValues,
}: {
  onChangeValues: (values: Array<MockOption>) => void;
}) {
  const [values, setValues] = useState<Array<MockOption>>([]);

  return (
    <MultiSelectFilter
      label="Mock Label"
      placeholder="Mock Placeholder"
      values={values}
      onChangeValues={(newValues) => {
        setValues(newValues);
        onChangeValues(newValues);
      }}
      optionsLabelMap={MOCK_OPTIONS_LABEL_MAP}
    />
  );
}

function setup() {
  const mockOnChangeValues = jest.fn();
  const user = userEvent.setup();

  render(<StatefulMultiSelectFilter onChangeValues={mockOnChangeValues} />);

  return { user, mockOnChangeValues };
}

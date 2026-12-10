import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import WorkflowHistoryEventDiagnosticsDuration from '../workflow-history-event-diagnostics-duration';

describe(WorkflowHistoryEventDiagnosticsDuration.name, () => {
  it('renders the formatted duration', () => {
    setup({ value: 900_000_000_000 });

    expect(screen.getByText('15m')).toBeInTheDocument();
  });

  it('renders zero durations as 0s', () => {
    setup({ value: 0 });

    expect(screen.getByText('0s')).toBeInTheDocument();
  });
});

function setup({ value }: { value: number }) {
  render(<WorkflowHistoryEventDiagnosticsDuration value={value} />);
}

import React from 'react';

import { render, screen } from '@/test-utils/rtl';

import WorkflowHistoryEventDiagnosticsTable from '../workflow-history-event-diagnostics-table';

describe(`${WorkflowHistoryEventDiagnosticsTable.name} durations`, () => {
  it('formats duration metadata values and leaves other numbers unchanged', () => {
    setup({
      metadata: {
        EventID: 7,
        ConfiguredTimeout: 900_000_000_000,
        StartToCloseTimeout: 5_400_000_000_000,
        ActivityType: 'x',
        RootCauses: [
          {
            rootCauseType: 'ACTIVITY_FAILURE',
            issueId: 1,
            metadata: {
              TimeElapsed: 900_000_000_000,
              CurrentTaskListBacklog: 42,
            },
          },
        ],
      },
    });

    expect(screen.getByText('ConfiguredTimeout')).toBeInTheDocument();
    expect(screen.getByText('StartToCloseTimeout')).toBeInTheDocument();
    expect(screen.getAllByText('15m')).toHaveLength(2);
    expect(screen.getByText('1h, 30m')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('formats durations inside object metadata rendered as JSON', () => {
    setup({
      metadata: {
        EventID: 7,
        ConfiguredTimeout: 900_000_000_000,
        ActivityTimeout: {
          TimeElapsed: 900_000_000_000,
          HeartBeatTimeout: 60_000_000_000,
        },
        ActivityScheduleBurst: { Threshold: 50 },
      },
    });

    expect(screen.getByText('15m')).toBeInTheDocument();
    expect(screen.getByText('"15m"')).toBeInTheDocument();
    expect(screen.getByText('"1m"')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });
});

function setup({ metadata }: { metadata: Record<string, any> }) {
  render(<WorkflowHistoryEventDiagnosticsTable metadata={metadata} />);
}

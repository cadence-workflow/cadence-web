import formatDiagnosticsNestedDurations from '../format-diagnostics-nested-durations';

describe('formatDiagnosticsNestedDurations', () => {
  it('formats duration fields nested in server metadata objects', () => {
    const value = {
      ActivityTimeout: {
        TimeElapsed: 900_000_000_000,
        HeartBeatTimeout: 60_000_000_000,
      },
      ExecutionTimeout: { ExecutionTime: 90_000_000_000 },
      ChildWfTimeout: { ExecutionTime: 120_000_000_000 },
      ActivityStartToCloseAtWorkflowTimeoutCap: {
        WorkflowTimeout: 300_000_000_000,
      },
      ActivityMissingHeartbeatTimeout: { Threshold: 600_000_000_000 },
      RootCauses: [
        {
          metadata: {
            HeartBeatingMetadata: { TimeElapsed: 30_000_000_000 },
          },
        },
      ],
    };

    expect(formatDiagnosticsNestedDurations(value)).toEqual({
      ActivityTimeout: { TimeElapsed: '15m', HeartBeatTimeout: '1m' },
      ExecutionTimeout: { ExecutionTime: '1m, 30s' },
      ChildWfTimeout: { ExecutionTime: '2m' },
      ActivityStartToCloseAtWorkflowTimeoutCap: { WorkflowTimeout: '5m' },
      ActivityMissingHeartbeatTimeout: { Threshold: '10m' },
      RootCauses: [
        {
          metadata: {
            HeartBeatingMetadata: { TimeElapsed: '30s' },
          },
        },
      ],
    });
  });

  it('keeps burst thresholds and other numeric metadata unchanged', () => {
    expect(
      formatDiagnosticsNestedDurations({
        ActivityScheduleBurst: {
          EventCount: 3,
          WindowInSeconds: 10,
          Threshold: 50,
        },
        Threshold: 50,
        EventID: 7,
        IssueID: 3,
      })
    ).toEqual({
      ActivityScheduleBurst: {
        EventCount: 3,
        WindowInSeconds: 10,
        Threshold: 50,
      },
      Threshold: 50,
      EventID: 7,
      IssueID: 3,
    });
  });

  it('keeps null, string and negative values unchanged', () => {
    expect(
      formatDiagnosticsNestedDurations({
        ConfiguredTimeout: null,
        StartToCloseTimeout: '900',
        HeartBeatTimeout: -1,
        TimeElapsed: NaN,
        ExecutionTime: undefined,
      })
    ).toEqual({
      ConfiguredTimeout: null,
      StartToCloseTimeout: '900',
      HeartBeatTimeout: -1,
      TimeElapsed: NaN,
      ExecutionTime: undefined,
    });
  });

  it('formats durations inside arrays of objects', () => {
    expect(
      formatDiagnosticsNestedDurations({
        RootCauses: [
          { HeartBeatingMetadata: { TimeElapsed: 900_000_000_000 } },
          { EventID: 4 },
        ],
      })
    ).toEqual({
      RootCauses: [
        { HeartBeatingMetadata: { TimeElapsed: '15m' } },
        { EventID: 4 },
      ],
    });
  });

  it('returns a new structure without mutating the input', () => {
    const input = {
      ActivityTimeout: {
        TimeElapsed: 900_000_000_000,
        HeartBeatTimeout: 60_000_000_000,
      },
    };
    const original = {
      ActivityTimeout: {
        TimeElapsed: 900_000_000_000,
        HeartBeatTimeout: 60_000_000_000,
      },
    };

    const result = formatDiagnosticsNestedDurations(input);

    expect(input).toEqual(original);
    expect(result).not.toBe(input);
    expect((result as typeof input).ActivityTimeout).not.toBe(
      input.ActivityTimeout
    );
    expect(result).toEqual({
      ActivityTimeout: { TimeElapsed: '15m', HeartBeatTimeout: '1m' },
    });
  });

  it('does not throw for fractional or huge values', () => {
    expect(() =>
      formatDiagnosticsNestedDurations({
        TimeElapsed: 1_500_000_000.5,
        WorkflowTimeout: 1e308,
      })
    ).not.toThrow();
  });
});

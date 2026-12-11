import { DIAGNOSTICS_DURATION_METADATA_KEYS } from '../../workflow-history-event-diagnostics-duration/workflow-history-event-diagnostics-duration.constants';
import workflowHistoryDiagnosticsParsersConfig from '../workflow-history-diagnostics-parsers.config';

describe('workflowHistoryDiagnosticsParsersConfig duration metadata parser', () => {
  const durationParser = workflowHistoryDiagnosticsParsersConfig.find(
    (parser) => parser.name === 'Duration metadata in nanoseconds'
  );

  it('defines the duration metadata parser', () => {
    expect(durationParser).toBeDefined();
  });

  it('matches all duration metadata keys with finite non-negative numbers', () => {
    DIAGNOSTICS_DURATION_METADATA_KEYS.forEach((key) => {
      expect(durationParser?.matcher(key, 900e9)).toBe(true);
    });
  });

  it('does not match Threshold outside ActivityMissingHeartbeatTimeout', () => {
    expect(durationParser?.matcher('Threshold', 600e9)).toBe(false);
    expect(durationParser?.matcher('Threshold', 50)).toBe(false);
  });

  it('does not match non-duration keys with number values', () => {
    expect(durationParser?.matcher('EventID', 900e9)).toBe(false);
    expect(durationParser?.matcher('IssueID', 900e9)).toBe(false);
    expect(durationParser?.matcher('ActivityScheduledID', 900e9)).toBe(false);
    expect(durationParser?.matcher('Attempt', 900e9)).toBe(false);
  });

  it('does not match malformed duration values', () => {
    expect(durationParser?.matcher('ConfiguredTimeout', '900')).toBe(false);
    expect(durationParser?.matcher('ConfiguredTimeout', -1)).toBe(false);
    expect(durationParser?.matcher('ConfiguredTimeout', NaN)).toBe(false);
    expect(durationParser?.matcher('ConfiguredTimeout', Infinity)).toBe(false);
    expect(durationParser?.matcher('ConfiguredTimeout', null)).toBe(false);
    expect(durationParser?.matcher('ConfiguredTimeout', undefined)).toBe(false);
    expect(durationParser?.matcher('ConfiguredTimeout', {})).toBe(false);
  });
});

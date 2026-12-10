import formatDuration from '../format-duration';
import formatNanosToDuration from '../format-nanos-to-duration';

describe('formatNanosToDuration', () => {
  it('converts nanoseconds to a protobuf Duration', () => {
    expect(formatNanosToDuration(1_500_000_000)).toEqual({
      seconds: '1',
      nanos: 500_000_000,
    });
  });

  it('formats fifteen minutes', () => {
    expect(formatDuration(formatNanosToDuration(900_000_000_000))).toBe('15m');
  });

  it('formats one hour and thirty minutes', () => {
    expect(formatDuration(formatNanosToDuration(5_400_000_000_000))).toBe(
      '1h, 30m'
    );
  });

  it('formats zero nanoseconds', () => {
    expect(formatDuration(formatNanosToDuration(0))).toBe('0s');
  });

  it('formats one and a half seconds', () => {
    expect(formatDuration(formatNanosToDuration(1_500_000_000))).toBe(
      '1s, 500ms'
    );
  });
});

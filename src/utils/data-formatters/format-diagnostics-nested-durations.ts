import formatDuration from '@/utils/data-formatters/format-duration';
import formatNanosToDuration from '@/utils/data-formatters/format-nanos-to-duration';
import {
  DIAGNOSTICS_DURATION_METADATA_KEYS,
  DIAGNOSTICS_DURATION_METADATA_PATHS,
} from '@/views/workflow-history/workflow-history-event-diagnostics-duration/workflow-history-event-diagnostics-duration.constants';

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
};

const isDurationMetadata = (
  key: string,
  parentKey: string | undefined,
  value: unknown
): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= 0 &&
  (DIAGNOSTICS_DURATION_METADATA_KEYS.some(
    (metadataKey) => metadataKey === key
  ) ||
    (parentKey !== undefined &&
      DIAGNOSTICS_DURATION_METADATA_PATHS.some(
        (path) => path === `${parentKey}.${key}`
      )));

const formatNestedDurations = (value: unknown, parentKey?: string): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => formatNestedDurations(item, parentKey));
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, childValue]) => [
        key,
        isDurationMetadata(key, parentKey, childValue)
          ? formatDuration(formatNanosToDuration(childValue))
          : formatNestedDurations(childValue, key),
      ])
    );
  }

  return value;
};

const formatDiagnosticsNestedDurations = (value: unknown): unknown =>
  formatNestedDurations(value);

export default formatDiagnosticsNestedDurations;

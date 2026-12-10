import formatDuration from '@/utils/data-formatters/format-duration';
import formatNanosToDuration from '@/utils/data-formatters/format-nanos-to-duration';

import { type Props } from './workflow-history-event-diagnostics-duration.types';

export default function WorkflowHistoryEventDiagnosticsDuration({
  value,
}: Props) {
  return <>{formatDuration(formatNanosToDuration(value))}</>;
}

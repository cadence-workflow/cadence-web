import { type Duration } from '@/__generated__/proto-ts/google/protobuf/Duration';

const NANOS_PER_SECOND = 1e9;

const formatNanosToDuration = (nanos: number): Duration => {
  return {
    seconds: String(Math.floor(nanos / NANOS_PER_SECOND)),
    nanos: nanos % NANOS_PER_SECOND,
  };
};

export default formatNanosToDuration;

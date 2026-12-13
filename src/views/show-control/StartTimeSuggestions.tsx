import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import { styled } from '@mui/material/styles';
import add from 'date-fns/add';
import format from 'date-fns/format';
import getMinutes from 'date-fns/getMinutes';
import getSeconds from 'date-fns/getSeconds';
import startOfMinute from 'date-fns/startOfMinute';
import type React from 'react';

import useCurrentTimestamp from '~/hooks/useCurrentTimestamp';

// TODO(mui): migrate to emotion
const BorderlessButton = styled(Button)({
  border: '0 !important',
  textTransform: 'none',
});

export type StartTimeSuggestion = { id: string } & (
  | {
      time: number;
      relative: true;
    }
  | {
      time: Date;
      relative: false;
    }
);

const formatRelativeDelay = (delayInSeconds: number): string => {
  const sign = delayInSeconds < 0 ? '-' : delayInSeconds > 0 ? '+' : '';
  if (delayInSeconds % 60 !== 0) {
    return `${sign}${delayInSeconds}s`;
  } else {
    return `${sign}${Math.floor(delayInSeconds / 60)}m`;
  }
};

export const createStartTimeSuggestionsFn = ({
  relativeIntervals = [],
  divisors = [],
}: {
  relativeIntervals?: number[];
  divisors?: number[];
} = {}) => {
  return (now: number): StartTimeSuggestion[] => {
    let lastProposedAbsoluteDate = add(
      startOfMinute(add(now, { seconds: 30 })),
      {
        minutes: 2,
      }
    );

    const result: StartTimeSuggestion[] = relativeIntervals.map(
      (diff): StartTimeSuggestion => ({
        id: `rel${diff}`,
        time: diff,
        relative: true,
      })
    );

    if (divisors.length > 0) {
      result.push({
        id: 'abs',
        time: lastProposedAbsoluteDate,
        relative: false,
      });

      for (const divisor of divisors) {
        const lastMinutes = getMinutes(lastProposedAbsoluteDate);
        const newProposedAbsoluteDate = add(lastProposedAbsoluteDate, {
          minutes: divisor - (lastMinutes % divisor),
        });
        result.push({
          id: `absDiv${divisor}`,
          time: newProposedAbsoluteDate,
          relative: false,
        });
        lastProposedAbsoluteDate = newProposedAbsoluteDate;
      }
    }

    return result;
  };
};

const defaultCreateStartTimeSuggestions = createStartTimeSuggestionsFn({
  relativeIntervals: [15, 30, 60, 120],
  divisors: [5, 15, 30, 60],
});

export type StartTimeSuggestionsProps = {
  readonly onChange: (suggestion: StartTimeSuggestion) => void;
  readonly startTimes?:
    StartTimeSuggestion[] | ((now: number) => StartTimeSuggestion[]);
};

/**
 * Component that shows suggested start times for the drone swarm, based on the
 * current date/time.
 */
const StartTimeSuggestions = ({
  onChange,
  startTimes = defaultCreateStartTimeSuggestions,
  ...rest
}: StartTimeSuggestionsProps): React.JSX.Element => {
  const now = useCurrentTimestamp(10_000); // update every 10 seconds
  const items = typeof startTimes === 'function' ? startTimes(now) : startTimes;

  return (
    <ButtonGroup variant='text' {...rest}>
      {items.map((suggestion) => (
        <BorderlessButton
          key={`button_${suggestion.id}`}
          color='inherit'
          onClick={() => {
            onChange(suggestion);
          }}
        >
          {suggestion.relative
            ? formatRelativeDelay(suggestion.time)
            : getSeconds(suggestion.time) === 0
              ? format(suggestion.time, 'HH:mm')
              : format(suggestion.time, 'HH:mm:ss')}
        </BorderlessButton>
      ))}
    </ButtonGroup>
  );
};

export default StartTimeSuggestions;

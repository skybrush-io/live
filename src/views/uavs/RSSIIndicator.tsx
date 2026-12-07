import clsx from 'clsx';
import type React from 'react';

import { makeStyles } from '@skybrush/app-theme-mui';
import { StatusPill } from '@skybrush/mui-components';

import { getSemanticsForRSSI } from '~/model/enums';
import { formatRSSI } from '~/utils/formatting';

export type RSSIIndicatorProps = Readonly<{
  className: string;
  rssi: number[];
}>;

const useStyles = makeStyles({
  group: {
    display: 'inline-flex',
    flexDirection: 'row',
    transform: 'translateY(1px)',
  },
  pill: {
    verticalAlign: 'text-top',
    transform: 'translateY(-1px)',
  },
});

/**
 * RSSI indicator component optimized to show one or two RSSI values at most,
 * in a nice compact split-pill layout.
 */
export const RSSIIndicator = ({
  className,
  rssi,
}: RSSIIndicatorProps): React.JSX.Element => {
  const classes = useStyles();
  if (rssi.length < 2) {
    // Show only one RSSI value in a full pill
    return (
      <StatusPill
        inline
        className={clsx(className, classes.pill)}
        status={getSemanticsForRSSI(rssi[0])}
      >
        {formatRSSI(rssi[0])}
      </StatusPill>
    );
  } else {
    // Show two RSSI values in a split pill
    return (
      <div className={clsx(className, classes.group)}>
        <StatusPill
          className={classes.pill}
          position='left'
          status={getSemanticsForRSSI(rssi[0])}
        >
          {formatRSSI(rssi[0])}
        </StatusPill>
        <StatusPill
          className={classes.pill}
          position='right'
          status={getSemanticsForRSSI(rssi[1])}
        >
          {formatRSSI(rssi[1])}
        </StatusPill>
      </div>
    );
  }
};

export default RSSIIndicator;

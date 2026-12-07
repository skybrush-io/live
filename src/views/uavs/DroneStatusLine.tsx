import clsx from 'clsx';
import { connect } from 'react-redux';

import { makeStyles, monospacedFont } from '@skybrush/app-theme-mui';

import { getBatteryFormatter } from '~/features/settings/selectors';
import {
  createSingleUAVStatusSummarySelector,
  getDeviationFromTakeoffHeadingByUavId,
  getLightColorByUavIdInCSSNotation,
  getUAVById,
} from '~/features/uavs/selectors';
import { NULL_ISLAND } from '~/model/geography';
import { getPreferredCoordinateFormatter } from '~/selectors/formatting';
import type { RootState } from '~/store/reducers';

import type { UAVListColumnSpec, UAVListRowData } from './columns';
import { getUAVListColumns } from './selectors';

type DroneStatusLineOwnProps = Partial<{
  id: string;
  label: string;
  secondaryLabel: string;
  editing: boolean;
}>;

type DroneStatusLineCalculatedProps = UAVListRowData & {
  columns: UAVListColumnSpec[];
};

type DroneStatusLineProps = DroneStatusLineOwnProps &
  DroneStatusLineCalculatedProps;

const useStyles = makeStyles({
  root: {
    alignItems: 'baseline',
    display: 'flex',
    flexGrow: 1,
    fontFamily: monospacedFont,
    fontSize: 'small',
    fontVariantNumeric: 'lining-nums tabular-nums',
    userSelect: 'none',
    whiteSpace: 'pre',
  },
  gone: {
    opacity: 0.7,
  },
});

/**
 * Status line in the drone list view that represents a single drone.
 */
const DroneStatusLine = ({
  columns,
  editing: _editing,
  id: _id,
  position = NULL_ISLAND,
  ...data
}: DroneStatusLineProps) => {
  const classes = useStyles();
  return (
    <div className={clsx(classes.root, data.gone && classes.gone)}>
      {columns.map(({ id, Cell, shownForRowsWithoutUav, style }) => (
        <div key={id} style={style}>
          {(!data.missing || shownForRowsWithoutUav) && (
            <Cell {...data} position={position} />
          )}
        </div>
      ))}
    </div>
  );
};

export default connect(
  // mapStateToProps
  () => {
    const statusSummarySelector = createSingleUAVStatusSummarySelector();
    return (
      state: RootState,
      { id: uavId }: DroneStatusLineOwnProps
    ): DroneStatusLineCalculatedProps => {
      const columns = getUAVListColumns(state);
      if (!uavId) {
        return {
          columns,
          missing: true,
        };
      }

      const uav = getUAVById(state, uavId);
      if (!uav) {
        return {
          columns,
          missing: true,
        };
      }

      const {
        debugString,
        gpsFix,
        heading,
        localPosition,
        mode,
        position,
        rssi,
      } = uav;
      const headingDeviation = getDeviationFromTakeoffHeadingByUavId(
        state,
        uavId
      );
      const color = getLightColorByUavIdInCSSNotation(state, uavId);
      return {
        batteryFormatter: getBatteryFormatter(state),
        columns,
        color,
        coordinateFormatter: getPreferredCoordinateFormatter(state),
        debugString,
        gpsFix,
        heading,
        headingDeviation,
        localPosition,
        mode,
        position,
        rssi,
        ...statusSummarySelector(state, uavId),
      };
    };
  }
)(DroneStatusLine);

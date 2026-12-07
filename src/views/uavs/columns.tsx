/**
 * @file Column definitions of the list layout of the UAV list.
 *
 * The header and the rows of the list are rendered by separate components.
 * Both of them use the cell styles defined here to keep the columns aligned.
 */

import isNil from 'lodash-es/isNil';
import type React from 'react';

import { makeStyles, Status } from '@skybrush/app-theme-mui';
import type { Vector3Tuple } from '@skybrush/math';
import { StatusPill, StatusText } from '@skybrush/mui-components';

import type { BatteryFormatter } from '~/components/battery';
import BatteryIndicator from '~/components/BatteryIndicator';
import ColoredLight from '~/components/ColoredLight';
import { GPSFixType } from '~/model/enums';
import type { GPSFix, GPSPosition } from '~/model/geography';
import {
  CoordinateFormat,
  getCoordinateFormatMaxLength,
} from '~/model/settings';
import { UAVSortKey } from '~/model/sorting';
import { UAVAge } from '~/model/uav';
import type { CoordinatePairFormatter } from '~/selectors/formatting';
import { formatCoordinateArray } from '~/utils/formatting';

import FlightModeStatusPill from './FlightModeStatusPill';
import GPSStatusPill from './GPSStatusPill';
import RSSIIndicator from './RSSIIndicator';

/**
 * Data of a single row of the UAV list that the cells are rendered from.
 */
export type UAVListRowData = Partial<{
  age: UAVAge;
  batteryFormatter: BatteryFormatter;
  batteryStatus: Record<string, any>;
  color: string;
  coordinateFormatter: CoordinatePairFormatter;
  debugString: string;
  details: string;
  gone: boolean;
  gpsFix: GPSFix;
  heading: number;
  headingDeviation: number;
  label: string;
  localPosition: Vector3Tuple;
  missing: boolean;
  mode: string;
  position: GPSPosition;
  rssi: number[];
  secondaryLabel: string;
  text: string;
  textSemantics: Status;
}>;

/**
 * IDs of the columns that can be shown in the UAV list view.
 */
export enum UAVListColumnId {
  ID = 'id',
  MISSION_ID = 'missionId',
  STATUS = 'status',
  MODE = 'mode',
  BATTERY = 'battery',
  LIGHT = 'light',
  RSSI = 'rssi',
  GPS = 'gps',
  POSITION = 'position',
  ALTITUDE_MSL = 'amsl',
  ALTITUDE_HOME = 'ahl',
  ALTITUDE_GROUND = 'agl',
  HEADING = 'heading',
  DETAILS = 'details',
}

/**
 * Specification of a single column that can be shown in the UAV list view.
 */
export type UAVListColumnSpec = {
  /** ID of the column */
  id: UAVListColumnId;

  /** Label of the column in the header. */
  label: string;

  /** Sort key to use when the user clicks on the header of the column. */
  sortKey?: UAVSortKey;

  /**
   * Width of the content of the column, as a CSS length. The column takes
   * the remaining space if it is not specified.
   */
  contentWidth?: string;

  /** Horizontal padding on both sides of the content, in pixels. */
  padding?: number;

  /** Alignment of the column */
  align: 'left' | 'center' | 'right';

  /** Whether to truncate overflowing text with an ellipsis. */
  truncate?: boolean;

  /** Whether the column is shown for mission slots with no UAV. */
  shownForRowsWithoutUav?: boolean;

  /** CSS style to apply on the column, if known. */
  style?: React.CSSProperties;

  /** Component that renders the cell of the column in a row. */
  Cell: React.ComponentType<UAVListRowData>;
};

/** Horizontal padding of the cells, in pixels, unless specified otherwise. */
const DEFAULT_CELL_PADDING = 4;

const useStyles = makeStyles((theme) => ({
  muted: {
    color: theme.palette.text.disabled,
  },
  pill: {
    verticalAlign: 'text-top',
    transform: 'translateY(-1px)',
  },
  statusPill: {
    width: 80,
  },
  modePill: {
    width: 48,
  },
  gpsPill: {
    width: 40,
    outline: 'none !important',
  },
  rssiPills: {
    width: 72,
    paddingLeft: 2,
  },
  batteryIndicator: {
    display: 'inline-block',
    fontFamily: theme.typography.fontFamily,
    textAlign: 'left',
    padding: theme.spacing(0, 0.5),
    width: '56px !important',
  },
}));

/**
 * Converts the absolute value of a heading deviation, in degrees, to the
 * corresponding semantic status that should be used to color the heading info
 * in the status line.
 */
const headingDeviationToStatus = (deviation?: number): Status => {
  const absDeviation = deviation ? Math.abs(deviation) : 0;
  if (absDeviation >= 20) {
    return Status.ERROR;
  }

  if (absDeviation >= 10) {
    return Status.WARNING;
  }

  return Status.OFF;
};

const MutedText = ({ children }: { readonly children: React.ReactNode }) => {
  const classes = useStyles();
  return <span className={classes.muted}>{children}</span>;
};

const IdCell = ({ label }: UAVListRowData) => label;

const MissionIdCell = ({ secondaryLabel }: UAVListRowData) => (
  <MutedText>{secondaryLabel}</MutedText>
);

const StatusCell = ({ age, details, text, textSemantics }: UAVListRowData) => {
  const classes = useStyles();
  return details || text ? (
    <StatusPill
      inline
      className={`${classes.pill} ${classes.statusPill}`}
      status={textSemantics ?? Status.INFO}
      hollow={age === UAVAge.GONE}
    >
      {details || text}
    </StatusPill>
  ) : null;
};

const ModeCell = ({ mode }: UAVListRowData) => {
  const classes = useStyles();
  return (
    <FlightModeStatusPill
      mode={mode}
      className={`${classes.pill} ${classes.modePill}`}
    />
  );
};

const BatteryCell = ({ batteryFormatter, batteryStatus }: UAVListRowData) => {
  const classes = useStyles();
  return (
    <BatteryIndicator
      className={classes.batteryIndicator}
      formatter={batteryFormatter}
      {...batteryStatus}
    />
  );
};

const LightCell = ({ color }: UAVListRowData) => (
  <ColoredLight inline color={color} />
);

const RSSICell = ({ rssi = [] }: UAVListRowData) => {
  const classes = useStyles();
  return <RSSIIndicator className={classes.rssiPills} rssi={rssi} />;
};

const GPSCell = ({ gpsFix }: UAVListRowData) => {
  const classes = useStyles();
  return (
    <GPSStatusPill
      className={`${classes.pill} ${classes.gpsPill}`}
      fixType={gpsFix?.type ?? GPSFixType.UNKNOWN}
    />
  );
};

const PositionCell = ({
  coordinateFormatter,
  localPosition,
  position,
}: UAVListRowData) => {
  if (localPosition) {
    return formatCoordinateArray(localPosition);
  }

  if (position) {
    return coordinateFormatter?.([position.lon ?? 0, position.lat ?? 0]) ?? '';
  }

  return <MutedText>no position</MutedText>;
};

const createAltitudeCell = (key: 'amsl' | 'ahl' | 'agl') =>
  function AltitudeCell({ position }: UAVListRowData) {
    const value = position?.[key];
    return isNil(value) ? <MutedText>———</MutedText> : `${value.toFixed(1)}m`;
  };

const HeadingCell = ({ heading, headingDeviation }: UAVListRowData) => (
  <StatusText status={headingDeviationToStatus(headingDeviation)}>
    {isNil(heading) ? '' : `${Math.round(heading)}°`}
  </StatusText>
);

const DetailsCell = ({ debugString }: UAVListRowData) => debugString ?? '';

/**
 * All the columns of the list layout of the UAV list, in the order they are
 * shown.
 */
export const UAV_LIST_COLUMNS: readonly UAVListColumnSpec[] = Object.freeze([
  {
    id: UAVListColumnId.ID,
    label: 'ID',
    sortKey: UAVSortKey.UAV_ID,
    contentWidth: '5ch',
    align: 'right',
    truncate: true,
    shownForRowsWithoutUav: true,
    Cell: IdCell,
  },
  {
    id: UAVListColumnId.MISSION_ID,
    label: 'sID',
    sortKey: UAVSortKey.MISSION_ID,
    contentWidth: '5ch',
    align: 'right',
    truncate: true,
    shownForRowsWithoutUav: true,
    Cell: MissionIdCell,
  },
  {
    id: UAVListColumnId.STATUS,
    label: 'Status',
    sortKey: UAVSortKey.STATUS,
    contentWidth: '80px',
    align: 'center',
    Cell: StatusCell,
  },
  {
    id: UAVListColumnId.MODE,
    label: 'Mode',
    sortKey: UAVSortKey.FLIGHT_MODE,
    contentWidth: '48px',
    align: 'center',
    Cell: ModeCell,
  },
  {
    id: UAVListColumnId.BATTERY,
    label: 'Battery',
    sortKey: UAVSortKey.BATTERY,
    contentWidth: '56px',
    align: 'left',
    Cell: BatteryCell,
  },
  {
    id: UAVListColumnId.LIGHT,
    label: '',
    contentWidth: '13px',
    padding: 0,
    align: 'center',
    Cell: LightCell,
  },
  {
    id: UAVListColumnId.RSSI,
    label: 'RSSI',
    sortKey: UAVSortKey.RSSI,
    contentWidth: '72px',
    align: 'center',
    Cell: RSSICell,
  },
  {
    id: UAVListColumnId.GPS,
    label: 'GPS',
    sortKey: UAVSortKey.GPS_FIX,
    contentWidth: '40px',
    align: 'center',
    Cell: GPSCell,
  },
  {
    id: UAVListColumnId.POSITION,
    label: 'Position',
    contentWidth: `${getCoordinateFormatMaxLength(CoordinateFormat.SIGNED_DEGREES)}ch`,
    align: 'left',
    truncate: true,
    Cell: PositionCell,
  },
  {
    id: UAVListColumnId.ALTITUDE_MSL,
    label: 'AMSL',
    sortKey: UAVSortKey.ALTITUDE_MSL,
    contentWidth: '6ch',
    align: 'right',
    truncate: true,
    Cell: createAltitudeCell('amsl'),
  },
  {
    id: UAVListColumnId.ALTITUDE_HOME,
    label: 'AHL',
    sortKey: UAVSortKey.ALTITUDE_HOME,
    contentWidth: '6ch',
    align: 'right',
    truncate: true,
    Cell: createAltitudeCell('ahl'),
  },
  {
    id: UAVListColumnId.ALTITUDE_GROUND,
    label: 'AGL',
    sortKey: UAVSortKey.ALTITUDE_GROUND,
    contentWidth: '6ch',
    align: 'right',
    truncate: true,
    Cell: createAltitudeCell('agl'),
  },
  {
    id: UAVListColumnId.HEADING,
    label: 'Hdg',
    sortKey: UAVSortKey.HEADING,
    contentWidth: '4ch',
    align: 'right',
    truncate: true,
    Cell: HeadingCell,
  },
  {
    id: UAVListColumnId.DETAILS,
    label: 'Details',
    align: 'left',
    Cell: DetailsCell,
  },
]);

/**
 * Adjusts the width of the position column to the given coordinate format.
 * Other columns are returned unchanged.
 */
export const adjustColumnForCoordinateFormat = (
  column: UAVListColumnSpec,
  coordinateFormat: CoordinateFormat
): UAVListColumnSpec =>
  column.id === UAVListColumnId.POSITION
    ? {
        ...column,
        contentWidth: `${getCoordinateFormatMaxLength(coordinateFormat)}ch`,
      }
    : column;

/**
 * Returns the inline style of the cells of a column, shared between the
 * header and the rows. Both of them lay out the cells in a flex container.
 * The cells use the monospaced font of the list; `ch` units refer to the
 * width of a single character in that font.
 */
export const getCellStyle = (
  column: UAVListColumnSpec
): React.CSSProperties => {
  const padding = column.padding ?? DEFAULT_CELL_PADDING;
  return {
    boxSizing: 'border-box',
    flexShrink: 0,
    padding: `0 ${padding}px`,
    textAlign: column.align,
    ...(column.contentWidth
      ? { width: `calc(${column.contentWidth} + ${2 * padding}px)` }
      : { flexGrow: 1 }),
    ...(column.truncate
      ? { overflow: 'hidden', textOverflow: 'ellipsis' }
      : undefined),
  };
};

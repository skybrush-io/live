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
import {
  UAV_DATA_ITEMS,
  type UAVDataItemSpec,
  UAVDataItemId,
} from '~/model/uav-columns';
import { UAVAge } from '~/model/uav';
import type { CoordinatePairFormatter } from '~/selectors/formatting';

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
 * Specification of a single column that can be shown in the UAV list view.
 */
export type UAVListColumnSpec = {
  /** The UAV data item shown in the column. */
  item: UAVDataItemSpec;

  /**
   * Width of the content of the column, as a CSS length. The last visible
   * column grows beyond this width to take the remaining space.
   */
  contentWidth: string;

  /** Horizontal padding on both sides of the content, in pixels. */
  padding?: number;

  /** Alignment of the column */
  align: 'left' | 'center' | 'right';

  /** Whether to truncate overflowing text with an ellipsis. */
  truncate?: boolean;

  /** CSS style to apply on the column, if known. */
  style?: React.CSSProperties;

  /** Component that renders the cell of the column in a row. */
  Cell: React.ComponentType<UAVListRowData>;
};

/** Horizontal padding of the cells, in pixels, unless specified otherwise. */
export const DEFAULT_CELL_PADDING = 4;

/**
 * Width of the content of the ID and sID columns. The mapping slot editor
 * overlaid on these columns depends on it.
 */
export const ID_COLUMN_CONTENT_WIDTH = '5ch';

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

/**
 * Formats a single local coordinate with two decimal digits, padded with
 * leading spaces to 6 characters. The padding keeps the decimal points of the
 * rows aligned for coordinates between -99.99 and 99.99.
 */
const formatLocalCoordinate = (value: number): string => {
  const absValue = Math.abs(value).toFixed(2);
  const sign = value < 0 && Number(absValue) !== 0 ? '-' : '';
  return (sign + absValue).padStart(6, ' ');
};

const PositionCell = ({
  coordinateFormatter,
  localPosition,
  position,
}: UAVListRowData) => {
  if (localPosition) {
    const [x, y, z] = localPosition.map(formatLocalCoordinate);
    return `${x}m ${y}m ${z}m`;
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
    item: UAV_DATA_ITEMS[UAVDataItemId.ID],
    contentWidth: ID_COLUMN_CONTENT_WIDTH,
    align: 'right',
    truncate: true,
    Cell: IdCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.MISSION_ID],
    contentWidth: ID_COLUMN_CONTENT_WIDTH,
    align: 'right',
    truncate: true,
    Cell: MissionIdCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.STATUS],
    contentWidth: '80px',
    align: 'center',
    Cell: StatusCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.MODE],
    contentWidth: '48px',
    align: 'center',
    Cell: ModeCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.BATTERY],
    contentWidth: '56px',
    align: 'left',
    Cell: BatteryCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.LIGHT],
    contentWidth: '13px',
    padding: 0,
    align: 'center',
    Cell: LightCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.RSSI],
    contentWidth: '72px',
    align: 'center',
    Cell: RSSICell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.GPS],
    contentWidth: '40px',
    align: 'center',
    Cell: GPSCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.POSITION],
    contentWidth: `${getCoordinateFormatMaxLength(CoordinateFormat.SIGNED_DEGREES)}ch`,
    align: 'left',
    truncate: true,
    Cell: PositionCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.ALTITUDE_MSL],
    contentWidth: '6ch',
    align: 'right',
    truncate: true,
    Cell: createAltitudeCell('amsl'),
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.ALTITUDE_HOME],
    contentWidth: '6ch',
    align: 'right',
    truncate: true,
    Cell: createAltitudeCell('ahl'),
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.ALTITUDE_GROUND],
    contentWidth: '6ch',
    align: 'right',
    truncate: true,
    Cell: createAltitudeCell('agl'),
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.HEADING],
    contentWidth: '4ch',
    align: 'right',
    truncate: true,
    Cell: HeadingCell,
  },
  {
    item: UAV_DATA_ITEMS[UAVDataItemId.DETAILS],
    contentWidth: '20ch',
    align: 'left',
    truncate: true,
    Cell: DetailsCell,
  },
]);

/**
 * IDs of the columns of the UAV list in their default order.
 */
export const DEFAULT_UAV_LIST_COLUMN_ORDER: readonly UAVDataItemId[] =
  UAV_LIST_COLUMNS.map(({ item }) => item.id);

/**
 * Column specifications of the UAV list, keyed by the IDs of their data items.
 */
export const UAV_LIST_COLUMNS_BY_ID: ReadonlyMap<
  UAVDataItemId,
  UAVListColumnSpec
> = new Map(UAV_LIST_COLUMNS.map((column) => [column.item.id, column]));

/**
 * Adjusts the width of the position column to the given coordinate format.
 * Other columns are returned unchanged.
 */
export const adjustColumnForCoordinateFormat = (
  column: UAVListColumnSpec,
  coordinateFormat: CoordinateFormat
): UAVListColumnSpec =>
  column.item.id === UAVDataItemId.POSITION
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
 *
 * @param column  the column specification
 * @param grow  whether the column should grow beyond its width to take the
 *        remaining space
 */
export const getCellStyle = (
  column: UAVListColumnSpec,
  grow: boolean
): React.CSSProperties => {
  const padding = column.padding ?? DEFAULT_CELL_PADDING;
  return {
    boxSizing: 'border-box',
    flexGrow: grow ? 1 : 0,
    flexShrink: 0,
    padding: `0 ${padding}px`,
    textAlign: column.align,
    width: `calc(${column.contentWidth} + ${2 * padding}px)`,
    ...(column.truncate
      ? { overflow: 'hidden', textOverflow: 'ellipsis' }
      : undefined),
  };
};

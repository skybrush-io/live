import isNil from 'lodash-es/isNil';
import memoize from 'memoizee';

import { type StoredUAV } from '~/features/uavs/types';
import { type PreparedI18nKey, tt } from '~/i18n';

import { GPSFixType } from './enums';

export type Comparable = number | string;

/**
 * Enum that describes the possible sorting keys for a list that shows
 * UAVs.
 */
export enum UAVSortKey {
  UAV_ID = 'uavId',
  MISSION_ID = 'missionId',
  STATUS = 'status',
  FLIGHT_MODE = 'flightMode',
  BATTERY = 'battery',
  GPS_FIX = 'gpsFix',
  ALTITUDE_MSL = 'amsl',
  ALTITUDE_HOME = 'ahl',
  ALTITUDE_GROUND = 'agl',
  HEADING = 'heading',
  RSSI = 'rssi',
}

/**
 * Order in which the UAV sort keys should appear on the UI.
 */
export const UAVSortKeys = [
  UAVSortKey.UAV_ID,
  UAVSortKey.MISSION_ID,
  UAVSortKey.STATUS,
  UAVSortKey.FLIGHT_MODE,
  UAVSortKey.BATTERY,
  UAVSortKey.RSSI,
  UAVSortKey.GPS_FIX,
  UAVSortKey.ALTITUDE_MSL,
  UAVSortKey.ALTITUDE_HOME,
  UAVSortKey.ALTITUDE_GROUND,
  UAVSortKey.HEADING,
];

/**
 * Given a UAV sort key from the UAVSortKey enum, returns a function that
 * can be invoked with a single UAV object from the Redux state store and that
 * returns a key that can be used for sorting UAVs according to the criteria
 * described by the UAVSortKey enum instance. Returns undefined for the default
 * sort key as it indicates that the UAVs should be left in whatever order they
 * are passed in to a sorting function.
 *
 * The functions returned by this function must be prepared to handle the case
 * of uav === undefined; this happens when the UAV list to sort has some
 * "empty" slots that correspond to unfilled mission slots.
 */
export const getKeyFunctionForUAVSortKey = memoize(
  (
    key: UAVSortKey
  ): ((uav: StoredUAV | undefined) => Comparable) | undefined => {
    switch (key) {
      case UAVSortKey.STATUS:
        // Sort UAVs based on their most severe error code
        return (uav) =>
          uav && Array.isArray(uav.errors) && uav.errors.length > 0
            ? Math.max(...uav.errors)
            : 0;

      case UAVSortKey.FLIGHT_MODE:
        // Sort UAVs based on their flight mode
        return (uav) => uav?.mode ?? '';

      case UAVSortKey.BATTERY:
        return (uav) => {
          if (isNil(uav)) {
            return -10000;
          }

          const { battery } = uav;
          if (isNil(battery.percentage)) {
            // Return voltage
            return isNil(battery.voltage) ? -10000 : battery.voltage;
          } else {
            // Return percentage. Add a large number to it so all percentages
            // are sorted below UAVs with voltages only.
            return battery.percentage >= 0
              ? battery.percentage + 10000
              : -10000;
          }
        };

      case UAVSortKey.GPS_FIX:
        return (uav) => {
          if (isNil(uav)) {
            return -10000;
          }

          // Sort by type first, then by number of satellites. We multiply a
          // numeric index derived from the type by 100, and add the number of
          // satellites to it.
          const { type = GPSFixType.NO_FIX, numSatellites = 0 } =
            uav?.gpsFix || {};

          // GPSFixType is numeric so this is easy
          return Math.max(type, 0) * 100 + Math.max(numSatellites, 0);
        };

      case UAVSortKey.ALTITUDE_MSL:
        // Sort UAVs based on altitude above mean sea level
        return (uav) => uav?.position?.amsl ?? -10000;

      case UAVSortKey.ALTITUDE_HOME:
        // Sort UAVs based on altitude above home
        // TODO(ntamas): fall back to Z coordinate if no AHL is given
        return (uav) => uav?.position?.ahl ?? -10000;

      case UAVSortKey.ALTITUDE_GROUND:
        // Sort UAVs based on altitude above ground
        // TODO(ntamas): fall back to Z coordinate if no AGL is given
        return (uav) => uav?.position?.agl ?? -10000;

      case UAVSortKey.HEADING:
        return (uav) => uav?.heading ?? 720;

      case UAVSortKey.RSSI:
        // Sort on the RSSI of the first channel only. We can make this more
        // sophisticated if needed; 99% of the case the first channel should be
        // enough. We make use of the fact that -1 means unknown RSSI.
        return (uav) => uav?.rssi?.[0] ?? -1;

      case UAVSortKey.UAV_ID:
      case UAVSortKey.MISSION_ID:
        // These keys do not depend on the StoredUAV object; sorting for
        // them is handled directly in the UAV list view layer using the
        // item tuple's uavId / missionIndex.
        return undefined;

      // No default
    }
  }
);

/**
 * IDs of the UAV data items that can be shown as columns in the UAV list.
 */
export enum UAVDataItemId {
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
 * Specification of a single UAV data item, independently of how it is shown
 * on the UI.
 */
export type UAVDataItemSpec = {
  /** ID of the data item */
  id: UAVDataItemId;

  /** Human-readable name of the data item, used in menus. */
  label: PreparedI18nKey;

  /**
   * Short label of the data item, used in column headers and in the sort
   * chip. The column header is empty if it is not specified.
   */
  shortLabel?: PreparedI18nKey;

  /**
   * Sort key associated with the data item. The data item is not sortable if
   * it is not specified.
   */
  sortKey?: UAVSortKey;

  /**
   * Whether the data item is essential. Essential data items cannot be
   * hidden, and they are also shown for mission slots with no UAV.
   */
  essential?: boolean;

  /**
   * Whether the data item is pinned. Pinned data items always come first, in
   * their default order, and the user cannot reorder them.
   */
  pinned?: boolean;
};

/**
 * Specifications of all the UAV data items, keyed by their IDs.
 */
export const UAV_DATA_ITEMS: Readonly<Record<UAVDataItemId, UAVDataItemSpec>> =
  Object.freeze({
    [UAVDataItemId.ID]: {
      id: UAVDataItemId.ID,
      label: tt('UAVList.columns.id.label'),
      shortLabel: tt('UAVList.columns.id.shortLabel'),
      sortKey: UAVSortKey.UAV_ID,
      essential: true,
      pinned: true,
    },
    [UAVDataItemId.MISSION_ID]: {
      id: UAVDataItemId.MISSION_ID,
      label: tt('UAVList.columns.missionId.label'),
      shortLabel: tt('UAVList.columns.missionId.shortLabel'),
      sortKey: UAVSortKey.MISSION_ID,
      essential: true,
      pinned: true,
    },
    [UAVDataItemId.STATUS]: {
      id: UAVDataItemId.STATUS,
      label: tt('UAVList.columns.status.label'),
      shortLabel: tt('UAVList.columns.status.shortLabel'),
      sortKey: UAVSortKey.STATUS,
    },
    [UAVDataItemId.MODE]: {
      id: UAVDataItemId.MODE,
      label: tt('UAVList.columns.mode.label'),
      shortLabel: tt('UAVList.columns.mode.shortLabel'),
      sortKey: UAVSortKey.FLIGHT_MODE,
    },
    [UAVDataItemId.BATTERY]: {
      id: UAVDataItemId.BATTERY,
      label: tt('UAVList.columns.battery.label'),
      shortLabel: tt('UAVList.columns.battery.shortLabel'),
      sortKey: UAVSortKey.BATTERY,
    },
    [UAVDataItemId.LIGHT]: {
      id: UAVDataItemId.LIGHT,
      label: tt('UAVList.columns.light.label'),
    },
    [UAVDataItemId.RSSI]: {
      id: UAVDataItemId.RSSI,
      label: tt('UAVList.columns.rssi.label'),
      shortLabel: tt('UAVList.columns.rssi.shortLabel'),
      sortKey: UAVSortKey.RSSI,
    },
    [UAVDataItemId.GPS]: {
      id: UAVDataItemId.GPS,
      label: tt('UAVList.columns.gps.label'),
      shortLabel: tt('UAVList.columns.gps.shortLabel'),
      sortKey: UAVSortKey.GPS_FIX,
    },
    [UAVDataItemId.POSITION]: {
      id: UAVDataItemId.POSITION,
      label: tt('UAVList.columns.position.label'),
      shortLabel: tt('UAVList.columns.position.shortLabel'),
    },
    [UAVDataItemId.ALTITUDE_MSL]: {
      id: UAVDataItemId.ALTITUDE_MSL,
      label: tt('UAVList.columns.amsl.label'),
      shortLabel: tt('UAVList.columns.amsl.shortLabel'),
      sortKey: UAVSortKey.ALTITUDE_MSL,
    },
    [UAVDataItemId.ALTITUDE_HOME]: {
      id: UAVDataItemId.ALTITUDE_HOME,
      label: tt('UAVList.columns.ahl.label'),
      shortLabel: tt('UAVList.columns.ahl.shortLabel'),
      sortKey: UAVSortKey.ALTITUDE_HOME,
    },
    [UAVDataItemId.ALTITUDE_GROUND]: {
      id: UAVDataItemId.ALTITUDE_GROUND,
      label: tt('UAVList.columns.agl.label'),
      shortLabel: tt('UAVList.columns.agl.shortLabel'),
      sortKey: UAVSortKey.ALTITUDE_GROUND,
    },
    [UAVDataItemId.HEADING]: {
      id: UAVDataItemId.HEADING,
      label: tt('UAVList.columns.heading.label'),
      shortLabel: tt('UAVList.columns.heading.shortLabel'),
      sortKey: UAVSortKey.HEADING,
    },
    [UAVDataItemId.DETAILS]: {
      id: UAVDataItemId.DETAILS,
      label: tt('UAVList.columns.details.label'),
      shortLabel: tt('UAVList.columns.details.shortLabel'),
    },
  });

/**
 * Returns the data item associated with the given sort key, if any.
 */
export const getUAVDataItemBySortKey = (
  sortKey: UAVSortKey
): UAVDataItemSpec | undefined =>
  Object.values(UAV_DATA_ITEMS).find((item) => item.sortKey === sortKey);

/**
 * Returns the order of the given data items, taking into account the order
 * stored by the user.
 *
 * Pinned items come first, in their default order. The other items follow
 * in the stored order. Unknown or duplicate IDs in the stored order are
 * ignored. Items missing from the stored order (e.g., items added in a newer
 * version) are inserted after their predecessor in the default order.
 *
 * @param defaultOrder  the IDs of the data items in their default order
 * @param storedOrder  the order of the items that are not pinned, as stored by
 *        the user; `undefined` if the user has not reordered the items
 */
export const resolveUAVDataItemOrder = (
  defaultOrder: readonly UAVDataItemId[],
  storedOrder?: readonly UAVDataItemId[]
): UAVDataItemId[] => {
  const pinned = defaultOrder.filter((id) => UAV_DATA_ITEMS[id].pinned);
  const movable = defaultOrder.filter((id) => !UAV_DATA_ITEMS[id].pinned);

  if (storedOrder === undefined) {
    return [...pinned, ...movable];
  }

  const movableIds = new Set(movable);
  const result: UAVDataItemId[] = [];
  for (const id of storedOrder) {
    if (movableIds.has(id) && !result.includes(id)) {
      result.push(id);
    }
  }

  // Items are visited in their default order. The predecessor of a missing
  // item is therefore already in the result.
  movable.forEach((id, index) => {
    if (!result.includes(id)) {
      const insertionIndex =
        index > 0 ? result.indexOf(movable[index - 1]) + 1 : 0;
      result.splice(insertionIndex, 0, id);
    }
  });

  return [...pinned, ...result];
};

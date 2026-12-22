import identity from 'lodash-es/identity';
import memoize from 'memoizee';
import { orderBy } from 'natural-orderby';
import type { UAVSortKeyAndOrder } from '~/features/settings/types';
import type { StoredUAV } from '~/features/uavs/types';

import {
  getFilterFunctionForUAVFilter,
  type UAVFilter,
} from '~/model/filtering';
import {
  getKeyFunctionForUAVSortKey,
  UAVSortKey,
  type Comparable,
} from '~/model/uav-columns';
import type { Nullable } from '~/utils/types';
import type { Item, UAVGroup, UAVIdAndMissionIndexPair } from './types';

// Helper functions related to sorting and filtering the UAVs list

function alwaysTrue(): boolean {
  return true;
}

/**
 * Returns an array filtering functon factory given a filter identifier. The
 * returned function must be called with a UAV-ID-to-state mapping and it will
 * return another function that can be used to filter an array of UAV IDs based
 * on the given filter.
 */
const getFilterFunctionForFilterIdentifier = memoize((filterId: UAVFilter) => {
  const filter = getFilterFunctionForUAVFilter(filterId);
  return filter
    ? (uavsByIds: Record<string, StoredUAV>) =>
        (uavIdAndMissionId: UAVIdAndMissionIndexPair | Item): boolean =>
          filter(uavsByIds[uavIdAndMissionId[0]!])
    : () => alwaysTrue;
});

/**
 * Returns a Lodash sorting function factory given a sort key. The returned
 * function must be called with a UAV-ID-to-state mapping and it will return
 * another function that can be used to sort an array of UAV IDs based on
 * the given sorting key.
 */
const getSortFunctionForKey = memoize((key: UAVSortKey) => {
  const getter = getKeyFunctionForUAVSortKey(key);
  return getter
    ? (uavsByIds: Record<string, StoredUAV>) =>
        (uavIdAndMissionId: UAVIdAndMissionIndexPair | Item): Comparable =>
          getter(uavsByIds[uavIdAndMissionId[0]!])
    : () => identity;
});

function applyFiltersToItems(
  filters: UAVFilter[],
  items: Item[],
  uavsByIds: Nullable<Record<string, StoredUAV>>
): Item[] {
  if (filters.length === 0) {
    return items;
  }

  for (const filter of filters) {
    const func = getFilterFunctionForFilterIdentifier(filter)(uavsByIds!);
    items = items.filter(func);
  }

  return items;
}

/**
 * Returns a key function that can be used to sort Items or
 * UAVIdAndMissionIndexPair tuples by the UAV ID (`item[0]`) or the mission
 * index (`item[1]`). Undefined values are placed at the end of the list.
 *
 * Returns `undefined` if the given sort key is not handled here.
 */
function getTupleKeyFunctionForSortKey(
  key: UAVSortKey
):
  | ((item: UAVIdAndMissionIndexPair | Item) => Comparable | undefined)
  | undefined {
  switch (key) {
    case UAVSortKey.UAV_ID:
      return (item) => item[0];
    case UAVSortKey.MISSION_ID:
      // Put items without a mission index (spare UAVs) after assigned ones
      return (item) => (item[1] === undefined ? Infinity : item[1]);
    default:
      return undefined;
  }
}

function applySortCriteriaToItems(
  sort: UAVSortKeyAndOrder,
  items: Item[],
  uavsByIds: Nullable<Record<string, StoredUAV>>
): Item[] {
  const { key, reverse } = sort || {};
  const tupleKeyFunc = getTupleKeyFunctionForSortKey(key);
  if (tupleKeyFunc) {
    return orderBy(items, [tupleKeyFunc], [reverse ? 'desc' : 'asc']);
  }

  if (uavsByIds) {
    const func = getSortFunctionForKey(key);
    return orderBy(items, [func(uavsByIds)], [reverse ? 'desc' : 'asc']);
  } else {
    // No need to sort, but we may need to reverse the items
    return reverse ? items.concat().reverse() : items;
  }
}

function applyFiltersToUAVGroups(
  filters: UAVFilter[],
  groups: UAVGroup[],
  uavsByIds: Nullable<Record<string, StoredUAV>>
): UAVGroup[] {
  if (filters.length === 0) {
    return groups;
  }

  for (const filter of filters) {
    const func = getFilterFunctionForFilterIdentifier(filter)(uavsByIds!);
    groups = groups.map((group: UAVGroup) => ({
      ...group,
      items: group.items.filter(func),
    }));
  }

  return groups;
}

function applySortCriteriaToUAVGroups(
  sort: UAVSortKeyAndOrder,
  groups: UAVGroup[],
  uavsByIds: Nullable<Record<string, StoredUAV>>
): UAVGroup[] {
  const { key, reverse } = sort || {};
  const tupleKeyFunc = getTupleKeyFunctionForSortKey(key);
  if (tupleKeyFunc) {
    return groups.map((group) => ({
      ...group,
      items: orderBy(group.items, [tupleKeyFunc], [reverse ? 'desc' : 'asc']),
    }));
  }

  if (uavsByIds) {
    // Use lodash to sort all items in each group
    const func = getSortFunctionForKey(key);
    return groups.map((group) => ({
      ...group,
      items: orderBy(
        group.items,
        [func(uavsByIds)],
        [reverse ? 'desc' : 'asc']
      ),
    }));
  } else {
    // No need to sort, but we may need to reverse the groups
    return reverse
      ? groups.map((group) => ({
          ...group,
          items: group.items.concat().reverse(),
        }))
      : groups;
  }
}

export function applyFiltersAndSortDisplayedUAVIdList(
  filters: UAVFilter[],
  sort: UAVSortKeyAndOrder,
  items: Item[],
  uavsByIds: Nullable<Record<string, StoredUAV>>
): Item[] {
  const filteredItems = applyFiltersToItems(filters, items, uavsByIds);
  return applySortCriteriaToItems(sort, filteredItems, uavsByIds);
}

export function applyFiltersAndSortDisplayedUAVGroups(
  filters: UAVFilter[],
  sort: UAVSortKeyAndOrder,
  groups: UAVGroup[],
  uavsByIds: Nullable<Record<string, StoredUAV>>
): UAVGroup[] {
  const filteredGroups = applyFiltersToUAVGroups(filters, groups, uavsByIds);
  return applySortCriteriaToUAVGroups(sort, filteredGroups, uavsByIds);
}

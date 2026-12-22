import isNil from 'lodash-es/isNil';
import { UAVFilter } from '~/model/filtering';
import { UAV_DATA_ITEMS } from '~/model/uav-columns';

import {
  getUAVListHiddenColumns,
  getUAVListSortPreference,
  getWindSpeedThresholds,
} from './selectors';
import { updateAppSettings } from './slice';

import { actions as dialogActions } from './dialog';

export const {
  closeAppSettingsDialog,
  setAppSettingsDialogTab,
  showAppSettingsDialog,
  toggleAppSettingsDialog,
} = dialogActions;

export function setSingleUAVListFilter(filter) {
  return (dispatch) => {
    dispatch(
      updateAppSettings('display', {
        uavListFilters:
          isNil(filter) || filter === UAVFilter.DEFAULT ? [] : [filter],
      })
    );
  };
}

export function setUAVListSortPreference({ key, reverse } = {}) {
  return (dispatch, getState) => {
    const currentSort = getUAVListSortPreference(getState());
    const updates = {};
    let changed = false;

    if (key && typeof key === 'string' && key.length > 0) {
      updates.key = key;
      changed = true;
    }

    if (reverse !== undefined && reverse !== null) {
      updates.reverse = Boolean(reverse);
      changed = true;
    }

    if (changed) {
      dispatch(
        updateAppSettings('display', {
          uavListSortPreference: { ...currentSort, ...updates },
        })
      );
    }
  };
}

/**
 * Restores the default order and visibility of the columns in the list layout
 * of the UAV list.
 */
export function resetUAVListColumns() {
  return updateAppSettings('display', {
    uavListColumnOrder: undefined,
    uavListHiddenColumns: [],
  });
}

/**
 * Sets the order of the columns in the list layout of the UAV list. Pinned
 * columns are left out from the stored order because they cannot be moved.
 */
export function setUAVListColumnOrder(order) {
  return updateAppSettings('display', {
    uavListColumnOrder: order.filter((id) => !UAV_DATA_ITEMS[id]?.pinned),
  });
}

export function toggleUAVListColumnVisibility(column) {
  return (dispatch, getState) => {
    const hiddenColumns = getUAVListHiddenColumns(getState());
    dispatch(
      updateAppSettings('display', {
        uavListHiddenColumns: hiddenColumns.includes(column)
          ? hiddenColumns.filter((item) => item !== column)
          : [...hiddenColumns, column],
      })
    );
  };
}

export function toggleUAVListSortDirection() {
  return (dispatch, getState) => {
    const currentSort = getUAVListSortPreference(getState());
    dispatch(
      updateAppSettings('display', {
        uavListSortPreference: {
          ...currentSort,
          reverse: !currentSort.reverse,
        },
      })
    );
  };
}

export function updateUAVVoltageThreshold(name, value) {
  return (dispatch, getState) => {
    const state = getState();
    let { fullChargeVoltage, lowVoltageThreshold, criticalVoltageThreshold } =
      state.settings.uavs;

    switch (name) {
      case 'criticalVoltageThreshold': {
        criticalVoltageThreshold = value;
        lowVoltageThreshold = Math.max(
          criticalVoltageThreshold,
          lowVoltageThreshold
        );
        fullChargeVoltage = Math.max(lowVoltageThreshold, fullChargeVoltage);

        break;
      }

      case 'lowVoltageThreshold': {
        lowVoltageThreshold = value;
        fullChargeVoltage = Math.max(lowVoltageThreshold, fullChargeVoltage);
        criticalVoltageThreshold = Math.min(
          lowVoltageThreshold,
          criticalVoltageThreshold
        );

        break;
      }

      case 'fullChargeVoltage': {
        fullChargeVoltage = value;
        lowVoltageThreshold = Math.min(fullChargeVoltage, lowVoltageThreshold);
        criticalVoltageThreshold = Math.min(
          lowVoltageThreshold,
          criticalVoltageThreshold
        );

        break;
      }
      // No default
    }

    dispatch(
      updateAppSettings('uavs', {
        fullChargeVoltage,
        lowVoltageThreshold,
        criticalVoltageThreshold,
      })
    );
  };
}

export function updateWindSpeedThreshold(name, value) {
  return (dispatch, getState) => {
    let { warning, error } = getWindSpeedThresholds(getState());

    switch (name) {
      case 'windSpeedWarningThreshold': {
        warning = value;
        error = Math.max(warning, error);

        break;
      }

      case 'windSpeedErrorThreshold': {
        error = value;
        warning = Math.min(warning, error);

        break;
      }
      // No default
    }

    dispatch(
      updateAppSettings('uavs', {
        windSpeedWarningThreshold: warning,
        windSpeedErrorThreshold: error,
      })
    );
  };
}

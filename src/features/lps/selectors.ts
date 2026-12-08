import { createSelector } from '@reduxjs/toolkit';

import { Status } from '@skybrush/app-theme-mui';

import { getTaskState, type LPSCalibrationTaskState } from '~/features/tasks';
import {
  type ErrorCode,
  getSeverityOfMostSevereErrorCode,
  Severity,
} from '~/flockwave/errors';
import type { AnchorState as AnchorStateFromServer } from '~/flockwave/types/lps';
import { convertAnchorFromServer } from '~/model/lps';
import type { AppSelector, RootState } from '~/store/reducers';
import { selectOrdered } from '~/utils/collections';
import { EMPTY_ARRAY } from '~/utils/redux';
import { isRecord } from '~/utils/types';

import type { Anchor, LocalPositioningSystem } from './types';

/**
 * Returns all the local positioning systems known to the server, in the order
 * they were added.
 */
export const getLocalPositioningSystems: AppSelector<LocalPositioningSystem[]> =
  createSelector(
    (state: RootState) => state.lps.items,
    selectOrdered,
  );

/**
 * Returns whether the LPS setup dialog is open.
 */
export const isLPSSetupDialogOpen: AppSelector<boolean> = (state) =>
  state.lps.dialog.open;

/**
 * Returns the local positioning system shown in the setup dialog. Falls back
 * to the first LPS if the user has not selected any or the selected one does
 * not exist any more.
 */
export const getLocalPositioningSystemShownInSetupDialog: AppSelector<
  LocalPositioningSystem | undefined
> = (state) => {
  const { dialog, items } = state.lps;
  const { byId, order } = items;
  const selected = dialog.selectedId ? byId[dialog.selectedId] : undefined;
  return selected ?? (order.length > 0 ? byId[order[0]] : undefined);
};

/**
 * Returns the state of the calibration task of the local positioning system
 * with the given ID.
 */
export const getCalibrationTaskOfLocalPositioningSystem = (
  state: RootState,
  lpsId: string
): LPSCalibrationTaskState | undefined =>
  getTaskState(state, { type: 'lps-calibration', taskId: lpsId });

const getCalibrationTaskOfLocalPositioningSystemShownInSetupDialog: AppSelector<
  LPSCalibrationTaskState | undefined
> = (state) => {
  const lps = getLocalPositioningSystemShownInSetupDialog(state);
  return lps
    ? getCalibrationTaskOfLocalPositioningSystem(state, lps.id)
    : undefined;
};

/**
 * Returns the anchors to show in the setup dialog. These are the anchors of
 * the LPS shown in the dialog, except when its calibration is suspended
 * with a list of anchors. In that case the calibration waits for the user to
 * review the proposed anchors, and the proposed ones are shown.
 */
export const getAnchorsShownInSetupDialog: AppSelector<Anchor[]> =
  createSelector(
    getLocalPositioningSystemShownInSetupDialog,
    getCalibrationTaskOfLocalPositioningSystemShownInSetupDialog,
    (lps, task) => {
      const object = task?.progress?.object;
      if (
        task?.status === 'suspended' &&
        isRecord(object) &&
        Array.isArray(object.anchors)
      ) {
        return (object.anchors as AnchorStateFromServer[]).map(
          convertAnchorFromServer
        );
      }

      return lps?.anchors ?? EMPTY_ARRAY;
    }
  );

/**
 * Returns the number of active anchors and the total number of anchors of
 * all the local positioning systems.
 */
export const getLocalPositioningSystemAnchorCounts: AppSelector<{
  active: number;
  total: number;
}> = createSelector(getLocalPositioningSystems, (systems) => {
  let active = 0;
  let total = 0;

  for (const { anchors } of systems) {
    total += anchors.length;
    active += anchors.filter((anchor) => anchor.active).length;
  }

  return { active, total };
});

const statusForSeverities: Record<Severity, Status> = {
  [Severity.INFO]: Status.SUCCESS,
  [Severity.WARNING]: Status.WARNING,
  [Severity.ERROR]: Status.ERROR,
  [Severity.FATAL]: Status.ERROR,
};

/**
 * Returns the overall status of the local positioning systems, derived from
 * the error codes of the systems and their anchors. A system without active
 * anchors is considered to be misconfigured.
 */
export const getOverallLPSStatus: AppSelector<Status> = createSelector(
  getLocalPositioningSystems,
  (systems) => {
    if (systems.length === 0) {
      return Status.OFF;
    }

    if (systems.some(({ anchors }) => !anchors.some((a) => a.active))) {
      return Status.ERROR;
    }

    const errorCodes: ErrorCode[] = systems.flatMap(({ anchors, errors }) => [
      ...errors,
      ...anchors.flatMap((anchor) => anchor.errors),
    ]);

    return statusForSeverities[getSeverityOfMostSevereErrorCode(errorCodes)];
  }
);

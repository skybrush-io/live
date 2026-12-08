import { createSelector } from '@reduxjs/toolkit';

import { Status } from '@skybrush/app-theme-mui';

import {
  type ErrorCode,
  getSeverityOfMostSevereErrorCode,
  Severity,
} from '~/flockwave/errors';
import type { AppSelector, RootState } from '~/store/reducers';
import { selectOrdered } from '~/utils/collections';

import type { LocalPositioningSystem } from './types';

/**
 * Returns all the local positioning systems known to the server, in the order
 * they were added.
 */
export const getLocalPositioningSystems: AppSelector<LocalPositioningSystem[]> =
  createSelector(
    (state: RootState) => state.lps,
    (lps) => selectOrdered(lps)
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
  const { byId, dialog, order } = state.lps;
  const selected = dialog.selectedId ? byId[dialog.selectedId] : undefined;
  return selected ?? (order.length > 0 ? byId[order[0]] : undefined);
};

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

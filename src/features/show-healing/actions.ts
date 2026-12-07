import { Base64 } from 'js-base64';

import type { ShowSpecification } from '@skybrush/show-format';

import { errorToString } from '~/error-handling';
import { getClockById } from '~/features/clocks/selectors';
import { getCurrentTickCountOnClock } from '~/features/clocks/utils';
import { updateMapping } from '~/features/mission/actions';
import { getMissionMapping } from '~/features/mission/selectors';
import { SHOW_UPLOAD_JOB } from '~/features/show/constants';
import {
  getBase64ShowBlob,
  getMeanSeaLevelReferenceOfShowCoordinatesOrNull,
  getOutdoorShowOrientation,
  getOutdoorShowOrigin,
  getShowClockReference,
  getShowStartTime,
} from '~/features/show/selectors';
import { setHealedDroneSpec } from '~/features/show/slice';
import { showError, showSuccess } from '~/features/snackbar/actions';
import { getCurrentGPSPositionByUavId } from '~/features/uavs/selectors';
import { startUploadJobFromUploadDialog } from '~/features/upload/actions';
import {
  openUploadDialogForJob,
  putUavsInWaitingQueue,
} from '~/features/upload/slice';
import type { ProgressStatus } from '~/flockwave/messages';
import type { ShowHealDroneConfig } from '~/flockwave/types';
import i18n from '~/i18n';
import messageHub from '~/message-hub';
import type { GPSPosition } from '~/model/geography';
import type { AppThunk, RootState } from '~/store/reducers';
import { toScaledJSONFromLonLat } from '~/utils/geography';
import workers from '~/workers';

import { SHOW_HEALING_START_TIME_OFFSET } from './constants';
import {
  canRequestShowHealing,
  getShowHealingDronePairs,
  getShowHealingResult,
  shouldAutoConfirmShowHealing,
} from './selectors';
import {
  _setShowHealingProgress,
  _setShowHealingResult,
  closeShowHealingDialog,
  type ShowHealingDroneResult,
} from './slice';

/**
 * Returns the current show time in seconds, or `null` if it is not known.
 *
 * TODO: temporary solution; the server will calculate the start time of the
 * healing drone later, without having to know the current show time here.
 */
const getCurrentShowTime = (state: RootState): number | null => {
  const startTime = getShowStartTime(state);
  if (startTime === null) {
    return null;
  }

  const clockId = getShowClockReference(state);
  if (clockId === null) {
    return Date.now() / 1000 - startTime;
  }

  const clock = getClockById(state, clockId);
  return clock
    ? getCurrentTickCountOnClock(clock) / clock.ticksPerSecond - startTime
    : null;
};

const isCalculationPending = (state: RootState): boolean =>
  getShowHealingResult(state).status === 'loading';

/**
 * Returns whether the given position has an AMSL altitude.
 */
const hasAMSLAltitude = (
  position: GPSPosition | undefined
): position is GPSPosition & { amsl: number } =>
  typeof position?.amsl === 'number';

/**
 * Assigns the replacement drones of the calculated show healing result to the
 * healed show slots, and opens the upload dialog with the replacement drones
 * in the queue. The upload is also started if auto-confirmation is enabled.
 */
export const confirmShowHealing = (): AppThunk => (dispatch, getState) => {
  const state = getState();
  const result = getShowHealingResult(state);
  if (result.status !== 'ready') {
    return;
  }

  const { droneResults } = result;
  const mapping = getMissionMapping(state);
  if (droneResults.some(({ uavId }) => mapping.includes(uavId))) {
    showError(i18n.t('showHealingDialog.problem.replacementInShow'));
    return;
  }

  const newMapping = [...mapping];
  for (const { missionIndex, spec, uavId } of droneResults) {
    newMapping[missionIndex] = uavId;
    dispatch(setHealedDroneSpec({ index: missionIndex, spec }));
  }

  dispatch(updateMapping(newMapping));
  dispatch(openUploadDialogForJob({ job: SHOW_UPLOAD_JOB }));
  dispatch(putUavsInWaitingQueue(droneResults.map(({ uavId }) => uavId)));
  if (shouldAutoConfirmShowHealing(state)) {
    dispatch(startUploadJobFromUploadDialog());
  }

  dispatch(closeShowHealingDialog());
  showSuccess(i18n.t('showHealingDialog.success'));
};

/**
 * Asks the server to calculate trajectories for the replacement drones in the
 * dialog that take over the show slots in the dialog, and extracts the
 * specifications of the healing drones from the resulting reduced show.
 */
export const requestShowHealing =
  (): AppThunk => async (dispatch, getState) => {
    const state = getState();
    if (!canRequestShowHealing(state)) {
      return;
    }

    const dronePairs = getShowHealingDronePairs(state);
    const show = getBase64ShowBlob(state);
    const origin = getOutdoorShowOrigin(state);
    const amslReference =
      getMeanSeaLevelReferenceOfShowCoordinatesOrNull(state);
    const startPositions = dronePairs.map(({ uavId }) =>
      getCurrentGPSPositionByUavId(state, uavId)
    );
    const showTime = getCurrentShowTime(state);

    if (
      dronePairs.length === 0 ||
      show === undefined ||
      origin === undefined ||
      amslReference === null ||
      !startPositions.every(hasAMSLAltitude) ||
      showTime === null
    ) {
      dispatch(
        _setShowHealingResult({
          status: 'error',
          error: i18n.t('showHealingDialog.problem.missingData'),
        })
      );
      return;
    }

    const requestedStartTime = Math.round(
      showTime + SHOW_HEALING_START_TIME_OFFSET
    );

    const droneConfigs: ShowHealDroneConfig[] = dronePairs.map(
      ({ missionIndex }, pairIndex) => {
        const startPosition = startPositions[pairIndex];
        return {
          drone_index: missionIndex,
          start_position: [
            ...toScaledJSONFromLonLat([startPosition.lon, startPosition.lat]),
            Math.round(startPosition.amsl * 1000),
          ],
        };
      }
    );

    dispatch(_setShowHealingResult({ status: 'loading' }));

    // TODO: cancel the calculation on the server when the dialog is closed.
    // It keeps running on the server now and its result is ignored here. The
    // server supports cancelling it with ASYNC-CANCEL. Live needs the receipt
    // of the async operation for that. startAsyncOperation() of the message
    // hub does not accept a cancel token yet, unlike command requests. Pass a
    // cancel token through it, then cancel it when the dialog is closed.
    try {
      const response = await messageHub.execute.healShow(
        show,
        {
          drones: droneConfigs,
          start_time: requestedStartTime,
        },
        {
          location: {
            origin: [
              ...toScaledJSONFromLonLat(origin),
              Math.round(amslReference * 1000),
            ],
            orientation: getOutdoorShowOrientation(state),
          },
        },
        {
          onProgress: ({ progress }: ProgressStatus) => {
            dispatch(_setShowHealingProgress(progress));
          },
        }
      );

      // The result is a show file containing only the healing drones, in the
      // order of the request. It is parsed in a worker to keep the UI
      // responsive.
      const { spec }: { spec: ShowSpecification } = await workers.loadShow(
        Base64.toUint8Array(response.show),
        { returnBlob: false }
      );
      const healedDroneSpecs = spec.swarm?.drones ?? [];
      // TODO: support partial healing later. The server rejects the whole
      // request now if any drone fails. Later it could heal only the drones
      // that succeed. The response then needs the drone index of each
      // returned drone and the reason of each failed drone. The drones would
      // be matched by drone index instead of by order, and the failed drones
      // would be shown to the user. The count check below would only fail if
      // no drone was healed.
      if (healedDroneSpecs.length !== dronePairs.length) {
        throw new Error(
          i18n.t('showHealingDialog.problem.invalidDroneCountInResult')
        );
      }

      const droneResults: ShowHealingDroneResult[] = dronePairs.map(
        ({ missionIndex, uavId }, pairIndex) => {
          const healedDroneSpec = healedDroneSpecs[pairIndex];
          const { trajectory } = healedDroneSpec.settings;
          return {
            missionIndex,
            uavId,
            startTime: trajectory.takeoffTime ?? trajectory.points[0][0],
            spec: healedDroneSpec,
          };
        }
      );

      // The result is obsolete if the dialog was closed or the drones were
      // changed in the meantime
      if (!isCalculationPending(getState())) {
        return;
      }

      dispatch(
        _setShowHealingResult({
          status: 'ready',
          droneResults,
        })
      );

      if (shouldAutoConfirmShowHealing(getState())) {
        dispatch(confirmShowHealing());
      }
    } catch (error) {
      if (!isCalculationPending(getState())) {
        return;
      }

      dispatch(
        _setShowHealingResult({ status: 'error', error: errorToString(error) })
      );
    }
  };

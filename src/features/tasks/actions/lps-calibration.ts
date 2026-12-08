import { errorToString } from '~/error-handling';
import type { CancelToken, ProgressStatus } from '~/flockwave/messages';
import messageHub from '~/message-hub';
import type { AppThunk } from '~/store/reducers';

import {
  _completeTask,
  _failTask,
  _setTaskProgress,
  _suspendTask,
} from '../slice';
import type {
  LPSCalibrationTaskData,
  LPSCalibrationTaskSpec,
  TaskKey,
} from '../types';
import { getTaskKey } from '../utils';

type ActiveOperation = {
  cancelToken: CancelToken;

  /** Resumes the operation; defined only while it is suspended. */
  resume?: ProgressStatus['resume'];
};

const activeOperations = new Map<TaskKey, ActiveOperation>();

/**
 * Runner for the calibration of a local positioning system.
 *
 * The calibration may suspend itself while it waits for the user. The
 * suspension details provided by the server are stored in the `object` field
 * of the progress information of the task.
 */
export const runLPSCalibrationTask =
  (spec: LPSCalibrationTaskSpec): AppThunk<Promise<void>> =>
  async (dispatch) => {
    const { params, taskId: lpsId } = spec;
    const key = getTaskKey(spec);
    const operation: ActiveOperation = {
      cancelToken: messageHub.createCancelToken(),
    };
    activeOperations.set(key, operation);

    const onProgress = (
      _id: string,
      { progress, resume, suspended }: ProgressStatus
    ) => {
      if (suspended) {
        operation.resume = resume;
        dispatch(_suspendTask({ key, progress }));
      } else {
        operation.resume = undefined;
        dispatch(_setTaskProgress({ key, progress }));
      }
    };

    try {
      await messageHub.startMultiObjectAsyncOperationForSingleId(
        lpsId,
        { type: 'X-LPS-CALIB', parameters: params },
        {
          cancelToken: operation.cancelToken,
          onProgress,
        }
      );
      dispatch(_completeTask({ key }));
    } catch (error: unknown) {
      dispatch(_failTask({ key, error: errorToString(error) }));
    } finally {
      activeOperations.delete(key);
    }
  };

/**
 * Resumes a suspended calibration with the given value. The interpretation of
 * the value depends on the type of the local positioning system.
 */
export const resumeLPSCalibrationTask =
  (data: LPSCalibrationTaskData, value: unknown): AppThunk =>
  async () => {
    const operation = activeOperations.get(getTaskKey(data));
    const resume = operation?.resume;
    if (operation && resume) {
      // Prevent resuming the same suspension twice
      operation.resume = undefined;
      await resume(value);
    }
  };

/**
 * Cancels a running or suspended calibration.
 */
export const cancelLPSCalibrationTask =
  (data: LPSCalibrationTaskData): AppThunk =>
  async () => {
    const operation = activeOperations.get(getTaskKey(data));
    if (!operation) {
      return;
    }

    try {
      await operation.cancelToken.cancel({ allowFailure: true });
    } catch (error) {
      // The token is not activated yet if the server has not sent a receipt
      console.warn(error);
    }
  };

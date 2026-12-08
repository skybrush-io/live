import type { AppThunk } from '~/store/reducers';

import { _clearTask, _startTask } from '../slice';
import type { StartOptions, TaskData, TaskSpec } from '../types';
import { getTaskKey, isTaskInProgress } from '../utils';
import { runLogDownloadTask } from './log-download';
import {
  cancelLPSCalibrationTask,
  resumeLPSCalibrationTask,
  runLPSCalibrationTask,
} from './lps-calibration';
import { clearRTHPlanTask, runRTHPlanTask } from './rth-plan';
import {
  clearUAVTestTask,
  resumeUAVTestTask,
  runUAVTestTask,
} from './uav-test';

/**
 * Starts the given task unless it is already in progress.
 *
 * Returns `undefined` if the task is already in progress, otherwise returns a
 * `Promise` that resolves when the task completes.
 */
export const startTask =
  (
    spec: TaskSpec,
    { silent = false }: StartOptions = {}
  ): AppThunk<Promise<void> | undefined> =>
  (dispatch, getState) => {
    // Ignore duplicate starts if the task is already running or suspended.
    const existing = getState().tasks[getTaskKey(spec)];
    if (isTaskInProgress(existing)) {
      return;
    }

    dispatch(_startTask(spec));

    switch (spec.type) {
      case 'log-download':
        return dispatch(
          runLogDownloadTask(spec, {
            retry: () => void dispatch(startTask(spec, { silent })),
          })
        );
      case 'uav-test':
        return dispatch(runUAVTestTask(spec, { silent }));
      case 'rth-plan':
        return dispatch(runRTHPlanTask(spec));
      case 'lps-calibration':
        return dispatch(runLPSCalibrationTask(spec));
    }
  };

/**
 * Resumes the given suspended task. The value is passed on to the server if
 * the task supports it.
 */
export const resumeTask =
  (data: TaskData, value?: unknown): AppThunk =>
  (dispatch) => {
    switch (data.type) {
      case 'log-download':
        return;
      case 'uav-test':
        void dispatch(resumeUAVTestTask(data));
        return;
      case 'rth-plan':
        return;
      case 'lps-calibration':
        void dispatch(resumeLPSCalibrationTask(data, value));
        return;
    }
  };

/**
 * Asks the server to cancel the given task if the task supports it.
 */
export const cancelTask =
  (data: TaskData): AppThunk =>
  (dispatch) => {
    switch (data.type) {
      case 'lps-calibration':
        void dispatch(cancelLPSCalibrationTask(data));
        return;
      default:
        return;
    }
  };

export const clearTask =
  (data: TaskData): AppThunk =>
  (dispatch) => {
    switch (data.type) {
      case 'log-download':
        break;
      case 'uav-test':
        dispatch(clearUAVTestTask(data));
        break;
      case 'rth-plan':
        dispatch(clearRTHPlanTask());
        break;
      case 'lps-calibration':
        break;
    }

    dispatch(_clearTask(getTaskKey(data)));
  };

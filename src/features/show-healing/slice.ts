import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { DroneSpecification } from '@skybrush/show-format';

import type { ProgressInfo } from '~/flockwave/messages';
import type { MissionIndex } from '~/model/missions';
import type { Identifier } from '~/utils/collections';

import type { ShowHealingField } from './types';

/**
 * Calculated result of a single healed drone.
 */
export type ShowHealingDroneResult = Readonly<{
  /** Index of the healed drone in the show */
  missionIndex: MissionIndex;
  /** ID of the replacement drone that takes over the show slot */
  uavId: Identifier;
  /** Takeoff time of the replacement drone, in seconds of show time */
  startTime: number;
  spec: DroneSpecification;
}>;

/**
 * State of the show healing calculation started from the dialog.
 */
export type ShowHealingResult =
  | Readonly<{ status: 'idle' }>
  | Readonly<{ status: 'loading'; progress?: ProgressInfo }>
  | Readonly<{ status: 'error'; error: string }>
  | Readonly<{
      status: 'ready';
      droneResults: ShowHealingDroneResult[];
    }>;

type ShowHealingDialogSliceState = {
  /** Whether to confirm the result automatically, skipping the review step */
  autoConfirm: boolean;
  /** Text entered into the drone fields of the dialog */
  fields: Record<ShowHealingField, string>;
  open: boolean;
  result: ShowHealingResult;
};

const IDLE_RESULT: ShowHealingResult = { status: 'idle' };

const createEmptyFields = (): Record<ShowHealingField, string> => ({
  slot: '',
  replacement: '',
});

const initialState: ShowHealingDialogSliceState = {
  autoConfirm: false,
  fields: createEmptyFields(),
  open: false,
  result: IDLE_RESULT,
};

const { actions, reducer } = createSlice({
  name: 'show-healing',
  initialState,
  reducers: {
    _setShowHealingResult: (
      state,
      action: PayloadAction<ShowHealingResult>
    ) => {
      state.result = action.payload;
    },

    /**
     * Stores the latest progress of the pending calculation. The progress is
     * ignored if the calculation is not pending any more.
     */
    _setShowHealingProgress: (state, action: PayloadAction<ProgressInfo>) => {
      if (state.result.status === 'loading') {
        state.result.progress = action.payload;
      }
    },

    closeShowHealingDialog: (state) => {
      state.open = false;
      state.result = IDLE_RESULT;
    },

    setShowHealingAutoConfirm: (state, action: PayloadAction<boolean>) => {
      state.autoConfirm = action.payload;
    },

    /**
     * Sets the text of a drone field and discards the previous result as it
     * belongs to the previous drones.
     */
    setShowHealingFieldText: (
      state,
      action: PayloadAction<{ field: ShowHealingField; text: string }>
    ) => {
      state.fields[action.payload.field] = action.payload.text;
      state.result = IDLE_RESULT;
    },

    /**
     * Opens the dialog with empty drone fields.
     */
    showShowHealingDialog: (state) => {
      state.open = true;
      state.fields = createEmptyFields();
      state.result = IDLE_RESULT;
    },
  },
});

export const {
  _setShowHealingProgress,
  _setShowHealingResult,
  closeShowHealingDialog,
  setShowHealingAutoConfirm,
  setShowHealingFieldText,
  showShowHealingDialog,
} = actions;

export default reducer;

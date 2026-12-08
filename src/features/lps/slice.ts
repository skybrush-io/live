/**
 * @file Slice of the state object that stores the last known states of the
 * local positioning systems known to the server.
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { notifyObjectsDeletedOnServer } from '~/features/objects/actions';
import {
  clearOrderedCollection,
  type Collection,
  EMPTY_COLLECTION,
  type Identifier,
  maybeDeleteItemsByIds,
} from '~/utils/collections';
import { noPayload } from '~/utils/redux';

import type { LocalPositioningSystem } from './types';
import { updateStateOfLocalPositioningSystem } from './utils';

type LPSSliceState = {
  items: Collection<LocalPositioningSystem>;
  dialog: {
    open: boolean;

    /**
     * ID of the LPS selected by the user in the setup dialog. The first LPS
     * is shown if it is undefined or refers to an LPS that does not exist.
     */
    selectedId: Identifier | undefined;
  };
};

const initialState: LPSSliceState = {
  items: EMPTY_COLLECTION,
  dialog: {
    open: false,
    selectedId: undefined,
  },
};

const { actions, reducer } = createSlice({
  name: 'lps',
  initialState,
  reducers: {
    clearLocalPositioningSystemList(state) {
      clearOrderedCollection<LocalPositioningSystem>(state.items);
    },

    closeLPSSetupDialog: noPayload<LPSSliceState>((state) => {
      state.dialog.open = false;
    }),

    selectLPSInSetupDialog(state, action: PayloadAction<Identifier>) {
      state.dialog.selectedId = action.payload;
    },

    /**
     * Updates the states of multiple local positioning systems, creating the
     * ones that do not exist yet.
     */
    setLPSStateMultiple(
      state,
      action: PayloadAction<
        Record<Identifier, Partial<Omit<LocalPositioningSystem, 'id'>>>
      >
    ) {
      for (const [id, lps] of Object.entries(action.payload)) {
        updateStateOfLocalPositioningSystem(state.items, id, lps);
      }
    },

    showLPSSetupDialog: noPayload<LPSSliceState>((state) => {
      state.dialog.open = true;
    }),
  },

  extraReducers(builder) {
    builder.addCase(notifyObjectsDeletedOnServer, (state, action) => {
      maybeDeleteItemsByIds(state.items, action.payload);
    });
  },
});

export const {
  clearLocalPositioningSystemList,
  closeLPSSetupDialog,
  selectLPSInSetupDialog,
  setLPSStateMultiple,
  showLPSSetupDialog,
} = actions;

export default reducer;

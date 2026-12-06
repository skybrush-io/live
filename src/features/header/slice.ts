/**
 * @file State slice for the layout of the widgets in the header of the app.
 */

import config from 'config';

import { createSlice, type Draft, type PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from 'nanoid';

import { noPayload } from '~/utils/redux';

import type { HeaderItemVisibility, StoredHeaderItem } from './types';
import { createHeaderLayoutFromGroups, findHeaderItemIndexById } from './utils';

type HeaderSliceState = {
  /** Whether the header is in edit mode. */
  editing: boolean;

  /**
   * The layout customized by the user; `null` if the user has not customized
   * the layout and the default from the configuration should be used.
   */
  layout: StoredHeaderItem[] | null;
};

const initialState: HeaderSliceState = {
  editing: false,
  layout: null,
};

/**
 * Returns the customized layout from the state, initializing it from the
 * configuration first if needed.
 */
const ensureCustomLayout = (state: Draft<HeaderSliceState>) => {
  state.layout ??= createHeaderLayoutFromGroups(config.headerComponents);
  return state.layout;
};

const { actions, reducer } = createSlice({
  name: 'header',
  initialState,
  reducers: {
    addHeaderSeparator: {
      prepare: () => ({ payload: `separator:${nanoid()}` }),
      reducer(state, action: PayloadAction<string>) {
        ensureCustomLayout(state).push({
          type: 'separator',
          id: action.payload,
        });
      },
    },

    addHeaderWidget(state, action: PayloadAction<string>) {
      const layout = ensureCustomLayout(state);
      const id = action.payload;
      if (findHeaderItemIndexById(layout, id) < 0) {
        layout.push({ type: 'widget', id });
      }
    },

    moveHeaderItem(
      state,
      action: PayloadAction<{ id: string; targetId: string }>
    ) {
      const layout = ensureCustomLayout(state);
      const { id, targetId } = action.payload;
      const fromIndex = findHeaderItemIndexById(layout, id);
      const toIndex = findHeaderItemIndexById(layout, targetId);
      if (fromIndex >= 0 && toIndex >= 0 && fromIndex !== toIndex) {
        const [item] = layout.splice(fromIndex, 1);
        layout.splice(toIndex, 0, item);
      }
    },

    removeHeaderItem(state, action: PayloadAction<string>) {
      const layout = ensureCustomLayout(state);
      const index = findHeaderItemIndexById(layout, action.payload);
      if (index >= 0) {
        layout.splice(index, 1);
      }
    },

    resetHeaderLayout: noPayload<HeaderSliceState>((state) => {
      state.layout = null;
    }),

    setHeaderEditing(state, action: PayloadAction<boolean>) {
      state.editing = action.payload;
    },

    setHeaderItemVisibility(
      state,
      action: PayloadAction<{ id: string; visibility: HeaderItemVisibility }>
    ) {
      const { id, visibility } = action.payload;
      const layout = ensureCustomLayout(state);
      const index = findHeaderItemIndexById(layout, id);
      const item = index >= 0 ? layout[index] : undefined;
      if (item?.type === 'widget') {
        item.visibility = visibility;
      }
    },
  },
});

export const {
  addHeaderSeparator,
  addHeaderWidget,
  moveHeaderItem,
  removeHeaderItem,
  resetHeaderLayout,
  setHeaderEditing,
  setHeaderItemVisibility,
} = actions;

export default reducer;

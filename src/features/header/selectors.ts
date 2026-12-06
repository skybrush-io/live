import config from 'config';

import { createSelector } from '@reduxjs/toolkit';
import { EnvironmentType } from '@skybrush/show-format';

import { getShowEnvironmentType } from '~/features/show/selectors';
import type { AppSelector, RootState } from '~/store/reducers';

import {
  HeaderDisplayContext,
  type HeaderItem,
  type StoredHeaderItem,
} from './types';
import {
  createHeaderLayoutFromGroups,
  isHeaderItemVisibleInContext,
  isSeparator,
  removeRedundantSeparators,
} from './utils';
import {
  AVAILABLE_HEADER_WIDGET_IDS,
  getHeaderWidgetVisibility,
  isHeaderWidgetAvailable,
} from './widgets';

const DEFAULT_HEADER_LAYOUT: StoredHeaderItem[] = createHeaderLayoutFromGroups(
  config.headerComponents
);

/**
 * Returns whether the header is in edit mode.
 */
export const isEditingHeader: AppSelector<boolean> = (state) =>
  state.header.editing;

/**
 * Returns whether the user has customized the header layout.
 */
export const isHeaderLayoutCustomized: AppSelector<boolean> = (state) =>
  state.header.layout !== null;

const getStoredHeaderLayout = (state: RootState): StoredHeaderItem[] =>
  state.header.layout ?? DEFAULT_HEADER_LAYOUT;

/**
 * Returns the layout of the header, without the widgets that are unknown or
 * not available with the current configuration.
 *
 * The visibility of each widget is resolved from the stored visibility and
 * the default visibility of the widget.
 */
export const selectEffectiveHeaderLayout: AppSelector<HeaderItem[]> =
  createSelector(getStoredHeaderLayout, (layout) =>
    layout
      .filter((item) => isSeparator(item) || isHeaderWidgetAvailable(item.id))
      .map((item): HeaderItem =>
        isSeparator(item)
          ? item
          : {
              ...item,
              visibility: getHeaderWidgetVisibility(item.id, item.visibility),
            }
      )
  );

/**
 * Returns the current display context of the header, depending on the type
 * of the environment (indoor or outdoor).
 */
export const selectHeaderDisplayContext: AppSelector<HeaderDisplayContext> =
  createSelector(getShowEnvironmentType, (environmentType) =>
    environmentType === EnvironmentType.INDOOR
      ? HeaderDisplayContext.INDOOR
      : HeaderDisplayContext.OUTDOOR
  );

/**
 * Returns the header items to show in the current display context.
 */
export const selectVisibleHeaderItems: AppSelector<HeaderItem[]> =
  createSelector(
    selectEffectiveHeaderLayout,
    selectHeaderDisplayContext,
    (layout, context) =>
      removeRedundantSeparators(
        layout.filter((item) => isHeaderItemVisibleInContext(item, context))
      )
  );

/**
 * Returns the IDs of the available widgets that are not in the header layout.
 */
export const selectHeaderWidgetsNotInLayout: AppSelector<string[]> =
  createSelector(selectEffectiveHeaderLayout, (layout) => {
    const usedIds = new Set(layout.map((item) => item.id));
    return AVAILABLE_HEADER_WIDGET_IDS.filter((id) => !usedIds.has(id));
  });

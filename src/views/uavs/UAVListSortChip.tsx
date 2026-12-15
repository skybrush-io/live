import SortAscending from '@mui/icons-material/ArrowDownward';
import SortDescending from '@mui/icons-material/ArrowUpward';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import clsx from 'clsx';
import { bindMenu, usePopupState } from 'material-ui-popup-state/hooks';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import CheckableMenuItem from '~/components/CheckableMenuItem';
import {
  setUAVListSortPreference,
  toggleUAVListSortDirection,
} from '~/features/settings/actions';
import type { UAVSortKeyAndOrder } from '~/features/settings/types';
import {
  getUAVDataItemBySortKey,
  UAVSortKey,
  UAVSortKeys,
} from '~/model/uav-columns';
import type { RootState } from '~/store/reducers';

import { bindChip, useChipStyles } from './chips';
import {
  getEffectiveUAVListSortOrder,
  isUAVListSortPreferenceOverridden,
} from './selectors';

type Props = Readonly<{
  onSetSortBy: (sortBy: Partial<UAVSortKeyAndOrder>) => void;
  onToggleSortDirection: () => void;
  sortBy: UAVSortKeyAndOrder;
  sortOverrideActive?: boolean;
}>;

/**
 * Chip in the header of the UAV list that shows the current sort order and
 * opens a menu to change it.
 */
const UAVListSortChip = ({
  onSetSortBy,
  onToggleSortDirection,
  sortBy,
  sortOverrideActive,
}: Props) => {
  const { t } = useTranslation();
  const classes = useChipStyles();
  const chipRef = useRef<HTMLDivElement>(null);
  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'uav-list-sort-options',
  });

  const setSortKey = useCallback(
    (value: UAVSortKey) => {
      onSetSortBy({ key: value });
      popupState.close();
    },
    [onSetSortBy, popupState]
  );
  const setSortReversed = useCallback(
    (value: boolean) => {
      onSetSortBy({ reverse: value });
      popupState.close();
    },
    [onSetSortBy, popupState]
  );

  // Sorting by UAV ID or mission ID is considered the "natural" order and
  // does not highlight the sort chip; other keys (battery, RSSI, etc.) do.
  const isSortActive =
    sortBy.key !== UAVSortKey.UAV_ID && sortBy.key !== UAVSortKey.MISSION_ID;

  return (
    <>
      <Chip
        ref={chipRef}
        className={clsx(
          sortOverrideActive && classes.chipDisabled,
          isSortActive ? classes.chipActive : classes.chip
        )}
        disabled={sortOverrideActive}
        variant='outlined'
        label={getUAVDataItemBySortKey(sortBy.key)?.shortLabel?.(t) ?? ''}
        size='small'
        {...bindChip({
          state: popupState,
          ref: chipRef.current,
          action: onToggleSortDirection,
          icon: sortBy.reverse ? <SortDescending /> : <SortAscending />,
        })}
      />
      <Menu {...bindMenu(popupState)}>
        <MenuItem dense disabled>
          {t('sorting.sortBy')}
        </MenuItem>
        {UAVSortKeys.map((sortKey) => (
          <CheckableMenuItem
            key={sortKey}
            dense
            checked={sortBy.key === sortKey}
            label={getUAVDataItemBySortKey(sortKey)?.label(t) ?? ''}
            role='menuitemradio'
            onClick={() => {
              setSortKey(sortKey);
            }}
          />
        ))}
        <Divider style={{ margin: '4px 0' }} />
        <CheckableMenuItem
          dense
          checked={!sortBy.reverse}
          label={t('sorting.ascending')}
          role='menuitemradio'
          onClick={() => {
            setSortReversed(false);
          }}
        />
        <CheckableMenuItem
          dense
          checked={Boolean(sortBy.reverse)}
          label={t('sorting.descending')}
          role='menuitemradio'
          onClick={() => {
            setSortReversed(true);
          }}
        />
      </Menu>
    </>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    sortBy: getEffectiveUAVListSortOrder(state),
    sortOverrideActive: isUAVListSortPreferenceOverridden(state),
  }),
  // mapDispatchToProps
  {
    onSetSortBy: setUAVListSortPreference,
    onToggleSortDirection: toggleUAVListSortDirection,
  }
)(UAVListSortChip);

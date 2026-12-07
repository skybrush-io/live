import Filter from '@mui/icons-material/FilterList';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { bindMenu, usePopupState } from 'material-ui-popup-state/hooks';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import CheckableMenuItem from '~/components/CheckableMenuItem';
import { setSingleUAVListFilter } from '~/features/settings/actions';
import { getUAVListFilters } from '~/features/settings/selectors';
import {
  UAVFilter,
  UAVFilters,
  labelsForUAVFilter,
  shortLabelsForUAVFilter,
} from '~/model/filtering';
import type { RootState } from '~/store/reducers';
import type { Nullable } from '~/utils/types';

import { bindChip, useChipStyles } from './chips';

const getFilterChipClass = (
  filters: UAVFilter[],
  classes: ReturnType<typeof useChipStyles>
): string => {
  const isFilterActive = Array.isArray(filters) && filters.length > 0;

  if (isFilterActive) {
    switch (filters[0]) {
      case UAVFilter.WITH_WARNINGS:
      case UAVFilter.INACTIVE_ONLY:
        return classes.warning;

      case UAVFilter.WITH_ERRORS:
        return classes.error;

      default:
        return classes.chipActive;
    }
  } else {
    return classes.chip;
  }
};

type Props = Readonly<{
  filters: UAVFilter[];
  onSetFilter: (filter: Nullable<UAVFilter>) => void;
}>;

/**
 * Chip in the header of the UAV list that shows the current filter and opens
 * a menu to change it.
 */
const UAVListFilterChip = ({ filters, onSetFilter }: Props) => {
  const { t } = useTranslation();
  const classes = useChipStyles();
  const chipRef = useRef<HTMLDivElement>(null);
  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'uav-list-filter-options',
  });

  const setFilter = useCallback(
    (value: Nullable<UAVFilter>) => {
      onSetFilter(value);
      popupState.close();
    },
    [onSetFilter, popupState]
  );

  const isFilterActive = Array.isArray(filters) && filters.length > 0;

  return (
    <>
      <Chip
        ref={chipRef}
        className={getFilterChipClass(filters, classes)}
        variant='outlined'
        label={
          isFilterActive
            ? filters.length > 1
              ? t('filtering.composite')
              : shortLabelsForUAVFilter[filters[0]](t)
            : t('filtering.filter')
        }
        size='small'
        {...bindChip({
          state: popupState,
          ref: chipRef.current,
          icon: isFilterActive ? true /* default X icon */ : <Filter />,
          action: isFilterActive
            ? (): void => {
                setFilter(null);
              }
            : undefined,
        })}
      />
      <Menu {...bindMenu(popupState)}>
        <MenuItem dense disabled>
          {t('filtering.filterBy')}
        </MenuItem>
        {UAVFilters.map((filter) => (
          <CheckableMenuItem
            key={filter}
            dense
            checked={
              (filters.length === 1 && filters[0] === filter) ||
              (filter === UAVFilter.DEFAULT && filters.length === 0)
            }
            label={labelsForUAVFilter[filter](t)}
            role='menuitemradio'
            onClick={() => {
              setFilter(filter);
            }}
          />
        ))}
      </Menu>
    </>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    filters: getUAVListFilters(state),
  }),
  // mapDispatchToProps
  {
    onSetFilter: setSingleUAVListFilter,
  }
)(UAVListFilterChip);

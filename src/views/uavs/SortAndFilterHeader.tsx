import SortAscending from '@mui/icons-material/ArrowDownward';
import SortDescending from '@mui/icons-material/ArrowUpward';
import Filter from '@mui/icons-material/FilterList';
import Chip, { type ChipProps } from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import type { Theme } from '@mui/material/styles';
import clsx from 'clsx';
import createColor from 'color';
import type { TFunction } from 'i18next';
import {
  bindMenu,
  bindTrigger,
  usePopupState,
  type PopupState,
} from 'material-ui-popup-state/hooks';
import React, { useCallback, useRef, type SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import {
  isThemeDark,
  makeStyles,
  monospacedFont,
} from '@skybrush/app-theme-mui';

import CheckableMenuItem from '~/components/CheckableMenuItem';
import Colors from '~/components/colors';
import FadeAndSlide from '~/components/transitions/FadeAndSlide';
import {
  setSingleUAVListFilter,
  setUAVListSortPreference,
  toggleUAVListSortDirection,
} from '~/features/settings/actions';
import {
  getUAVListFilters,
  getUAVListLayout,
} from '~/features/settings/selectors';
import {
  UAVListLayout,
  type UAVSortKeyAndOrder,
} from '~/features/settings/types';
import {
  UAVFilter,
  UAVFilters,
  labelsForUAVFilter,
  shortLabelsForUAVFilter,
} from '~/model/filtering';
import {
  getUAVDataItemBySortKey,
  UAVSortKey,
  UAVSortKeys,
} from '~/model/uav-columns';
import type { RootState } from '~/store/reducers';
import type { Nullable } from '~/utils/types';

import type { UAVListColumnSpec } from './columns';
import { HEADER_HEIGHT } from './constants';
import {
  getEffectiveUAVListSortOrder,
  getUAVListColumns,
  isUAVListSortPreferenceOverridden,
} from './selectors';
import UAVListColumnsMenu from './UAVListColumnsMenu';

const createChipStyle = (
  color: string | null,
  theme: Theme
): Record<string, any> => {
  const result: Record<string, any> = {
    cursor: 'hand',
    '& .MuiChip-deleteIcon': {
      color: 'inherit',
    },
  };

  if (color) {
    const lighter = createColor(color).hsl().lighten(0.08).string();
    result['color'] = theme.palette.getContrastText(color);
    result['backgroundColor'] = color;
    result['boxShadow'] = `0 0 4px 2px ${color}`;
    result['&:focus'] = {
      color: theme.palette.getContrastText(color),
      backgroundColor: `${lighter} !important`,
    };
    result['&:hover'] = {
      color: theme.palette.getContrastText(color),
      backgroundColor: `${lighter} !important`,
    };
    result['& svg'] = {
      color: `${theme.palette.getContrastText(color)} '!important'`,
    };
  }

  return result;
};

const useStyles = makeStyles((theme: Theme) => ({
  root: {
    backdropFilter: 'blur(5px)',
    background: isThemeDark(theme)
      ? 'rgba(36, 36, 36, 0.54)'
      : 'rgba(255, 255, 255, 0.8)',
    borderBottom: `1px solid ${theme.palette.divider}`,
    minWidth: 800,
    overflow: 'hidden',
    zIndex: 10,
    minHeight: HEADER_HEIGHT + 1 /* 1px for the border */,
  },

  floating: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  widgets: {
    display: 'flex',
    position: 'absolute',
    right: theme.spacing(0.5),
    top: theme.spacing(1),
    margin: 'auto',
    zIndex: 20,

    '& div': {
      margin: theme.spacing(0, 0, 0, 0.5),
    },
  },

  headerLine: {
    alignItems: 'stretch',
    cursor: 'default',
    display: 'flex',
    flexWrap: 'nowrap',
    fontFamily: monospacedFont,
    fontSize: 'small',
    height: HEADER_HEIGHT,
    overflow: 'hidden',
    // Same as the left padding of the rows in DroneListItem
    paddingLeft: theme.spacing(0.5),
    userSelect: 'none',
    whiteSpace: 'pre',
    width: '100%',
    zIndex: 10,
  },

  // Width, padding and alignment come from the column definitions. Labels
  // are always truncated; translated labels may be longer than the column.
  headerLineItem: {
    lineHeight: HEADER_HEIGHT + 'px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },

  sortable: {
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: theme.palette.action.hover,
    },
    transition: theme.transitions.create(['background-color'], {
      duration: theme.transitions.duration.short,
    }),
  },

  sortActive: {
    textDecoration: 'underline',
    textUnderlineOffset: '4px',
  },

  success: createChipStyle(Colors.success, theme),
  warning: createChipStyle(Colors.warning, theme),
  error: createChipStyle(Colors.error, theme),

  chip: createChipStyle(null, theme),
  chipActive: createChipStyle(Colors.info, theme),
  chipDisabled: createChipStyle(Colors.off, theme),
}));

const getFilterChipClass = (
  filters: UAVFilter[],
  classes: ReturnType<typeof useStyles>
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

function bindChip({
  state,
  ref,
  icon,
  action,
  popupTrigger = 'chip',
}: {
  state: PopupState;
  ref: HTMLElement | null;
  icon?: React.ReactElement | boolean;
  action?: () => void;
  popupTrigger?: 'chip' | 'icon';
}): Partial<ChipProps> {
  const result: Partial<ChipProps> = bindTrigger(state);
  const opener = (event: SyntheticEvent<any>): void => {
    state.open(ref ?? event);
  };

  result.onContextMenu = result.onClick;

  if (popupTrigger === 'icon') {
    // The whole chip triggers the default action, the right icon opens the popup
    result.onDelete = opener;
    if (action) {
      result.onClick = action;
    }
  } else {
    // Right icon triggers special action (if any), the whole chip opens the popup
    if (icon) {
      /* map true (default icon) to 'undefined', which also means the default icon */
      result.deleteIcon = icon === true ? undefined : icon;
      result.onDelete = action ?? opener;
    }
  }

  return result;
}

function formatHeaderCells(
  columns: readonly UAVListColumnSpec[],
  sortBy: UAVSortKeyAndOrder,
  classes: ReturnType<typeof useStyles>,
  onClick: (key: UAVSortKey) => void,
  t: TFunction
): React.ReactNode {
  return columns.map(({ item: { id, shortLabel, sortKey }, style }) => (
    <div
      key={id}
      className={clsx(
        classes.headerLineItem,
        sortKey && classes.sortable,
        sortKey !== undefined && sortBy.key === sortKey && classes.sortActive
      )}
      style={style}
      onClick={
        sortKey
          ? (): void => {
              onClick(sortKey);
            }
          : undefined
      }
    >
      {shortLabel?.(t)}
    </div>
  ));
}

type SortAndFilterHeaderProps = Readonly<{
  columns: UAVListColumnSpec[];
  filters: UAVFilter[];
  floating?: boolean;
  layout: UAVListLayout;
  onSetFilter: (filter: Nullable<UAVFilter>) => void;
  onSetSortBy: (sortBy: Partial<UAVSortKeyAndOrder>) => void;
  onToggleSortDirection: () => void;
  sortBy: UAVSortKeyAndOrder;
  sortOverrideActive?: boolean;
}>;

const SortAndFilterHeader = ({
  columns,
  filters,
  floating,
  layout,
  onSetFilter,
  onSetSortBy,
  onToggleSortDirection,
  sortBy,
  sortOverrideActive,
}: SortAndFilterHeaderProps): React.JSX.Element => {
  const { t } = useTranslation();
  const classes = useStyles();
  const sortChipRef = useRef<HTMLDivElement>(null);
  const sortPopupState = usePopupState({
    variant: 'popover',
    popupId: 'uav-list-sort-options',
  });
  const filterChipRef = useRef<HTMLDivElement>(null);
  const filterPopupState = usePopupState({
    variant: 'popover',
    popupId: 'uav-list-filter-options',
  });
  const columnsChipRef = useRef<HTMLDivElement>(null);
  const columnsPopupState = usePopupState({
    variant: 'popover',
    popupId: 'uav-list-column-options',
  });

  const setFilter = useCallback(
    (value: Nullable<UAVFilter>) => {
      if (onSetFilter) {
        onSetFilter(value);
      }

      filterPopupState.close();
    },
    [onSetFilter, filterPopupState]
  );
  const setSortKey = useCallback(
    (value: UAVSortKey) => {
      if (onSetSortBy) {
        onSetSortBy({ key: value });
      }

      sortPopupState.close();
    },
    [onSetSortBy, sortPopupState]
  );
  const setSortReversed = useCallback(
    (value: boolean) => {
      if (onSetSortBy) {
        onSetSortBy({ reverse: Boolean(value) });
      }

      sortPopupState.close();
    },
    [onSetSortBy, sortPopupState]
  );
  const onSetSortKeyOrToggleSortDirection = useCallback(
    (value: UAVSortKey) => {
      if (sortBy.key === value) {
        if (onToggleSortDirection) {
          onToggleSortDirection();
        }
      } else {
        if (onSetSortBy) {
          onSetSortBy({ key: value });
        }
      }
    },
    [onSetSortBy, onToggleSortDirection, sortBy]
  );

  // Sorting by UAV ID or mission ID is considered the "natural" order and
  // does not highlight the sort chip; other keys (battery, RSSI, etc.) do.
  const isSortActive =
    sortBy.key !== UAVSortKey.UAV_ID && sortBy.key !== UAVSortKey.MISSION_ID;
  const isFilterActive = Array.isArray(filters) && filters.length > 0;

  return (
    <div className={clsx(classes.root, floating && classes.floating)}>
      <div className={classes.widgets}>
        <Chip
          ref={sortChipRef}
          className={clsx(
            sortOverrideActive && classes.chipDisabled,
            isSortActive ? classes.chipActive : classes.chip
          )}
          disabled={sortOverrideActive}
          variant='outlined'
          label={getUAVDataItemBySortKey(sortBy.key)?.shortLabel?.(t) ?? ''}
          size='small'
          {...bindChip({
            state: sortPopupState,
            ref: sortChipRef.current,
            action: onToggleSortDirection,
            icon: sortBy?.reverse ? <SortDescending /> : <SortAscending />,
          })}
        />
        <Menu {...bindMenu(sortPopupState)}>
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
            checked={!sortBy?.reverse}
            label={t('sorting.ascending')}
            role='menuitemradio'
            onClick={() => {
              setSortReversed(false);
            }}
          />
          <CheckableMenuItem
            dense
            checked={Boolean(sortBy?.reverse)}
            label={t('sorting.descending')}
            role='menuitemradio'
            onClick={() => {
              setSortReversed(true);
            }}
          />
        </Menu>

        <Chip
          ref={filterChipRef}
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
            state: filterPopupState,
            ref: filterChipRef.current,
            icon: isFilterActive ? true /* default X icon */ : <Filter />,
            action: isFilterActive
              ? (): void => {
                  setFilter(null);
                }
              : undefined,
          })}
        />
        <Menu {...bindMenu(filterPopupState)}>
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

        {layout === UAVListLayout.LIST && (
          <>
            <Chip
              ref={columnsChipRef}
              className={classes.chip}
              variant='outlined'
              label={t('UAVList.columnsChip')}
              size='small'
              {...bindChip({
                state: columnsPopupState,
                ref: columnsChipRef.current,
              })}
            />
            <UAVListColumnsMenu {...bindMenu(columnsPopupState)} />
          </>
        )}
      </div>
      <FadeAndSlide in={layout === UAVListLayout.LIST}>
        <div className={classes.headerLine}>
          {formatHeaderCells(
            columns,
            sortBy,
            classes,
            onSetSortKeyOrToggleSortDirection,
            t
          )}
        </div>
      </FadeAndSlide>
    </div>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    columns: getUAVListColumns(state),
    filters: getUAVListFilters(state),
    layout: getUAVListLayout(state),
    sortBy: getEffectiveUAVListSortOrder(state),
    sortOverrideActive: isUAVListSortPreferenceOverridden(state),
  }),
  // mapDispatchToProps
  {
    onSetFilter: setSingleUAVListFilter,
    onSetSortBy: setUAVListSortPreference,
    onToggleSortDirection: toggleUAVListSortDirection,
  }
)(SortAndFilterHeader);

import type { Theme } from '@mui/material/styles';
import clsx from 'clsx';
import type { TFunction } from 'i18next';
import type React from 'react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import {
  isThemeDark,
  makeStyles,
  monospacedFont,
} from '@skybrush/app-theme-mui';

import FadeAndSlide from '~/components/transitions/FadeAndSlide';
import {
  setUAVListSortPreference,
  toggleUAVListSortDirection,
} from '~/features/settings/actions';
import { getUAVListLayout } from '~/features/settings/selectors';
import {
  UAVListLayout,
  type UAVSortKeyAndOrder,
} from '~/features/settings/types';
import type { UAVSortKey } from '~/model/uav-columns';
import type { RootState } from '~/store/reducers';

import type { UAVListColumnSpec } from './columns';
import { HEADER_HEIGHT } from './constants';
import { getEffectiveUAVListSortOrder, getUAVListColumns } from './selectors';
import UAVListColumnsChip from './UAVListColumnsChip';
import UAVListFilterChip from './UAVListFilterChip';
import UAVListSortChip from './UAVListSortChip';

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
}));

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
  floating?: boolean;
  layout: UAVListLayout;
  onSetSortBy: (sortBy: Partial<UAVSortKeyAndOrder>) => void;
  onToggleSortDirection: () => void;
  sortBy: UAVSortKeyAndOrder;
}>;

const SortAndFilterHeader = ({
  columns,
  floating,
  layout,
  onSetSortBy,
  onToggleSortDirection,
  sortBy,
}: SortAndFilterHeaderProps): React.JSX.Element => {
  const { t } = useTranslation();
  const classes = useStyles();

  const onSetSortKeyOrToggleSortDirection = useCallback(
    (value: UAVSortKey) => {
      if (sortBy.key === value) {
        onToggleSortDirection();
      } else {
        onSetSortBy({ key: value });
      }
    },
    [onSetSortBy, onToggleSortDirection, sortBy]
  );

  return (
    <div className={clsx(classes.root, floating && classes.floating)}>
      <div className={classes.widgets}>
        <UAVListSortChip />
        <UAVListFilterChip />
        {layout === UAVListLayout.LIST && <UAVListColumnsChip />}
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
    layout: getUAVListLayout(state),
    sortBy: getEffectiveUAVListSortOrder(state),
  }),
  // mapDispatchToProps
  {
    onSetSortBy: setUAVListSortPreference,
    onToggleSortDirection: toggleUAVListSortDirection,
  }
)(SortAndFilterHeader);

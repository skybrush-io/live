import Chip from '@mui/material/Chip';
import { bindPopover, usePopupState } from 'material-ui-popup-state/hooks';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { bindChip, useChipStyles } from './chips';
import UAVListColumnsPopover from './UAVListColumnsPopover';

/**
 * Chip in the header of the UAV list that opens a popover to reorder and hide
 * the columns of the list.
 */
const UAVListColumnsChip = () => {
  const { t } = useTranslation();
  const classes = useChipStyles();
  const chipRef = useRef<HTMLDivElement>(null);
  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'uav-list-column-options',
  });

  return (
    <>
      <Chip
        ref={chipRef}
        className={classes.chip}
        variant='outlined'
        label={t('UAVList.columnsChip')}
        size='small'
        {...bindChip({
          state: popupState,
          ref: chipRef.current,
        })}
      />
      <UAVListColumnsPopover {...bindPopover(popupState)} />
    </>
  );
};

export default UAVListColumnsChip;

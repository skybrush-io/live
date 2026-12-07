/**
 * @file Shared styles and helpers of the chips in the header of the UAV list.
 */

import type { ChipProps } from '@mui/material/Chip';
import type { Theme } from '@mui/material/styles';
import createColor from 'color';
import { bindTrigger, type PopupState } from 'material-ui-popup-state/hooks';
import type React from 'react';
import type { SyntheticEvent } from 'react';

import { makeStyles } from '@skybrush/app-theme-mui';

import Colors from '~/components/colors';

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

/**
 * Hook that returns the class names of the possible chip styles.
 */
export const useChipStyles = makeStyles((theme: Theme) => ({
  success: createChipStyle(Colors.success, theme),
  warning: createChipStyle(Colors.warning, theme),
  error: createChipStyle(Colors.error, theme),

  chip: createChipStyle(null, theme),
  chipActive: createChipStyle(Colors.info, theme),
  chipDisabled: createChipStyle(Colors.off, theme),
}));

/**
 * Returns the props that bind a chip to the popup that it opens.
 */
export function bindChip({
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

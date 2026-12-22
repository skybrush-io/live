import Check from '@mui/icons-material/Check';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem, { type MenuItemProps } from '@mui/material/MenuItem';
import type React from 'react';

export type CheckableMenuItemProps = Omit<
  MenuItemProps,
  'children' | 'selected'
> &
  Readonly<{
    checked: boolean;
    label: React.ReactNode;
  }>;

/**
 * Menu item that shows a check mark in front of its label when it is checked.
 *
 * The check mark is the only indicator of the checked state; the item does
 * not use the highlighted style of selected menu items. Use the
 * `menuitemradio` role for items where only one of a group can be checked.
 */
const CheckableMenuItem = ({
  checked,
  label,
  role = 'menuitemcheckbox',
  ...rest
}: CheckableMenuItemProps) => (
  <MenuItem aria-checked={checked} role={role} {...rest}>
    <ListItemIcon>{checked ? <Check fontSize='small' /> : null}</ListItemIcon>
    <ListItemText primary={label} />
  </MenuItem>
);

export default CheckableMenuItem;

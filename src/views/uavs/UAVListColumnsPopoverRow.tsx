import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Check from '@mui/icons-material/Check';
import DragIndicator from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import type { SxProps, Theme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import type { UAVDataItemId, UAVDataItemSpec } from '~/model/uav-columns';

/** Width of the drag handle, in pixels */
const HANDLE_WIDTH = 28;

const styles = {
  dragging: {
    backgroundColor: 'action.selected',
    zIndex: 1,
  },

  handle: {
    alignItems: 'center',
    alignSelf: 'stretch',
    color: 'text.secondary',
    cursor: 'grab',
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'center',
    // Prevents scrolling instead of dragging on touch devices
    touchAction: 'none',
    width: HANDLE_WIDTH,
  },
} satisfies Record<string, SxProps<Theme>>;

type Props = Readonly<{
  item: UAVDataItemSpec;
  visible: boolean;
  onToggle: (id: UAVDataItemId) => void;
}>;

/**
 * A single row in the popover where the user can reorder and hide the
 * columns of the UAV list. Essential rows cannot be hidden.
 */
const UAVListColumnsPopoverRow = ({ item, visible, onToggle }: Props) => {
  const { t } = useTranslation();
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id });

  return (
    <ListItem
      ref={setNodeRef}
      disablePadding
      sx={isDragging ? styles.dragging : undefined}
      style={{
        // Keep the row aligned with the list while dragging
        transform: CSS.Translate.toString(
          transform ? { ...transform, x: 0 } : null
        ),
        transition,
      }}
    >
      <ListItemButton
        dense
        disabled={item.essential}
        onClick={() => {
          onToggle(item.id);
        }}
      >
        <ListItemIcon sx={{ minWidth: 32 }}>
          {visible ? <Check fontSize='small' /> : null}
        </ListItemIcon>
        <ListItemText primary={item.label(t)} />
      </ListItemButton>
      <Box
        ref={setActivatorNodeRef}
        aria-label={t('UAVList.dragToReorder')}
        sx={styles.handle}
        {...attributes}
        {...listeners}
      >
        <DragIndicator fontSize='small' />
      </Box>
    </ListItem>
  );
};

export default UAVListColumnsPopoverRow;

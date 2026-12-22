import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import RestartAlt from '@mui/icons-material/RestartAlt';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover, { type PopoverProps } from '@mui/material/Popover';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import {
  resetUAVListColumns,
  setUAVListColumnOrder,
  toggleUAVListColumnVisibility,
} from '~/features/settings/actions';
import { getUAVListHiddenColumns } from '~/features/settings/selectors';
import { UAV_DATA_ITEMS, type UAVDataItemId } from '~/model/uav-columns';
import type { RootState } from '~/store/reducers';

import { getUAVListColumnOrder } from './selectors';
import UAVListColumnsPopoverRow from './UAVListColumnsPopoverRow';

// Pointer movement needed before a drag starts; shorter movements are clicks
const DRAG_ACTIVATION_DISTANCE = 5;

type Props = Readonly<{
  hiddenColumns: UAVDataItemId[];
  order: UAVDataItemId[];
  resetUAVListColumns: () => void;
  setUAVListColumnOrder: (order: UAVDataItemId[]) => void;
  toggleUAVListColumnVisibility: (column: UAVDataItemId) => void;
}> &
  Omit<PopoverProps, 'children'>;

/**
 * Popover where the user can reorder and hide the columns of the UAV list.
 * The popover stays open to let the user make several changes.
 */
const UAVListColumnsPopover = ({
  hiddenColumns,
  order,
  resetUAVListColumns,
  setUAVListColumnOrder,
  toggleUAVListColumnVisibility,
  ...rest
}: Props) => {
  const { t } = useTranslation();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const movableIds = order.filter((id) => !UAV_DATA_ITEMS[id].pinned);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      const fromIndex = movableIds.findIndex((id) => id === active.id);
      const toIndex = movableIds.findIndex((id) => id === over.id);
      setUAVListColumnOrder(arrayMove(movableIds, fromIndex, toIndex));
    }
  };

  const renderRow = (id: UAVDataItemId) => (
    <UAVListColumnsPopoverRow
      key={id}
      item={UAV_DATA_ITEMS[id]}
      visible={UAV_DATA_ITEMS[id].essential || !hiddenColumns.includes(id)}
      onToggle={toggleUAVListColumnVisibility}
    />
  );

  return (
    <Popover
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      {...rest}
    >
      <List dense>
        <DndContext
          collisionDetection={closestCenter}
          sensors={sensors}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={movableIds}
            strategy={verticalListSortingStrategy}
          >
            {movableIds.map(renderRow)}
          </SortableContext>
        </DndContext>
        <Divider />
        <ListItemButton dense onClick={resetUAVListColumns}>
          <ListItemIcon sx={{ minWidth: 32 }}>
            <RestartAlt fontSize='small' />
          </ListItemIcon>
          <ListItemText primary={t('UAVList.resetColumns')} />
        </ListItemButton>
      </List>
    </Popover>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    hiddenColumns: getUAVListHiddenColumns(state),
    order: getUAVListColumnOrder(state),
  }),
  // mapDispatchToProps
  {
    resetUAVListColumns,
    setUAVListColumnOrder,
    toggleUAVListColumnVisibility,
  }
)(UAVListColumnsPopover);

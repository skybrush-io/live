import {
  closestCenter,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragOverEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';
import { useTheme } from '@mui/material/styles';
import { useCallback, useRef, useState } from 'react';
import { connect } from 'react-redux';

import ScrollableComponentHint from '~/components/ScrollableComponentHint';
import type { RootState } from '~/store/reducers';

import HeaderEditorDragPreview from './HeaderEditorDragPreview';
import HeaderEditorItem from './HeaderEditorItem';
import HeaderEditorItemMenu from './HeaderEditorItemMenu';
import HeaderEditorToolbar from './HeaderEditorToolbar';
import { selectEffectiveHeaderLayout } from './selectors';
import { moveHeaderItem, removeHeaderItem } from './slice';
import type { HeaderItem } from './types';
import { isSeparator } from './utils';
import { HEADER_WIDGETS } from './widgets';

// Pointer movement needed before a drag starts; shorter movements are clicks
const DRAG_ACTIVATION_DISTANCE = 5;

type DragState = {
  itemId: string;

  /** Whether the pointer is outside the header. */
  outside: boolean;
};

type MenuState = {
  anchorEl: HTMLElement | null;
  itemId: string | null;
};

type Props = Readonly<{
  layout: HeaderItem[];
  moveHeaderItem: (payload: { id: string; targetId: string }) => void;
  removeHeaderItem: (id: string) => void;
}>;

const isRemovable = (item: HeaderItem): boolean =>
  isSeparator(item) || HEADER_WIDGETS[item.id].essential !== true;

/**
 * Edit mode of the header where the user can rearrange, add and remove the
 * widgets and separators.
 */
const HeaderEditor = ({ layout, moveHeaderItem, removeHeaderItem }: Props) => {
  const theme = useTheme();
  const stripRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [menu, setMenu] = useState<MenuState>({
    anchorEl: null,
    itemId: null,
  });
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Finds the drop target with `closestCenter`, unless the pointer is above
  // or below the header. There is no drop target in that case, and dropping
  // the item removes it. Keyboard drags have no pointer coordinates and can
  // only reorder the items.
  const collisionDetection: CollisionDetection = useCallback((args) => {
    const bounds = stripRef.current?.getBoundingClientRect();
    const pointer = args.pointerCoordinates;
    if (
      bounds &&
      pointer &&
      (pointer.y < bounds.top || pointer.y > bounds.bottom)
    ) {
      return [];
    }

    return closestCenter(args);
  }, []);

  const draggedItem = drag
    ? layout.find((item) => item.id === drag.itemId)
    : undefined;
  const removing = Boolean(
    drag?.outside && draggedItem && isRemovable(draggedItem)
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDrag({ itemId: String(active.id), outside: false });
  };

  const handleDragOver = ({ over }: DragOverEvent) => {
    setDrag((drag) => drag && { ...drag, outside: over === null });
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) {
      const item = layout.find((item) => item.id === active.id);
      if (item && isRemovable(item)) {
        removeHeaderItem(item.id);
      }
    } else if (active.id !== over.id) {
      moveHeaderItem({ id: String(active.id), targetId: String(over.id) });
    }

    setDrag(null);
  };

  const handleDragCancel = () => {
    setDrag(null);
  };

  return (
    <>
      <Box ref={stripRef} sx={{ display: 'flex', minWidth: 0 }}>
        <ScrollableComponentHint orientation='horizontal'>
          <DndContext
            collisionDetection={collisionDetection}
            sensors={sensors}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
          >
            <SortableContext
              items={layout}
              strategy={horizontalListSortingStrategy}
            >
              {layout.map((item) => (
                <HeaderEditorItem
                  key={item.id}
                  item={item}
                  onClick={(event, item) => {
                    setMenu({ anchorEl: event.currentTarget, itemId: item.id });
                  }}
                />
              ))}
            </SortableContext>

            {/* The preview is rendered in a portal to escape the clipping
                of the header */}
            <Portal>
              <DragOverlay
                // The removed item has no position to animate back to
                dropAnimation={removing ? null : undefined}
                zIndex={theme.zIndex.modal}
              >
                {draggedItem && (
                  <HeaderEditorDragPreview
                    item={draggedItem}
                    removing={removing}
                  />
                )}
              </DragOverlay>
            </Portal>
          </DndContext>
        </ScrollableComponentHint>
      </Box>

      <HeaderEditorToolbar />

      <HeaderEditorItemMenu
        anchorEl={menu.anchorEl}
        item={layout.find((item) => item.id === menu.itemId) ?? null}
        onClose={() => {
          setMenu((menu) => ({ ...menu, anchorEl: null }));
        }}
      />
    </>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    layout: selectEffectiveHeaderLayout(state),
  }),
  // mapDispatchToProps
  { moveHeaderItem, removeHeaderItem }
)(HeaderEditor);

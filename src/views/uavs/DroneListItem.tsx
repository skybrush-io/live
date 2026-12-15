import { useDraggable, useDroppable } from '@dnd-kit/core';
import type { Theme } from '@mui/material/styles';
import clsx from 'clsx';
import type React from 'react';
import { useCallback, useId } from 'react';

import { makeStyles } from '@skybrush/app-theme-mui';

import Colors from '~/components/colors';

import { GRID_ITEM_WIDTH } from './constants';
import type { UAVDragData, UAVDropData } from './UAVDragDropContext';
import { uavIdToDOMNodeId } from './utils';

const useStyles = makeStyles((theme: Theme) => ({
  root: {
    alignItems: 'center',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    minWidth: GRID_ITEM_WIDTH,
    padding: theme.spacing(0.25, 0.5),
    position: 'relative',

    scrollMarginTop:
      '3em' /* to account for the hovering header in the list view */,

    // Transitions disabled because it makes hard to follow which item is
    // selected when the user is holding down a keyboard navigation key
    // continuously.
    // transition: theme.transitions.create(['background-color', 'box-shadow']),
  },

  draggable: {
    '&:hover': {
      boxShadow: theme.shadows[4],
    },
  },

  selectable: {
    '&:hover': {
      backgroundColor: theme.palette.action.hover,
    },
  },

  selected: {
    backgroundColor: theme.palette.action.selected,
    '&:hover': {
      backgroundColor: theme.palette.action.selected,
    },
  },

  fill: {
    flexGrow: 1,
    padding: theme.spacing(2, 0),
  },

  stretch: {
    alignItems: 'stretch !important',
  },

  verticalPadding: {
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
  },
}));

const hiddenStyle: React.CSSProperties = { opacity: 0 };
const dropIndicatorStyle: React.CSSProperties = {
  backgroundColor: Colors.dropTarget,
};

type DragDropAreaProps = React.PropsWithChildren<
  Readonly<{
    id?: string;
    onDrop?: (id: string) => void;
  }>
> &
  Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'>;

/**
 * Component that encapsulates the logic required to handle drag-and-drop
 * gestures in a list item. Items with a UAV can be dragged, and UAVs can be
 * dropped on items with an `onDrop` handler.
 */
const DragDropArea = ({
  children,
  className,
  id,
  onDrop,
  ...rest
}: DragDropAreaProps): React.JSX.Element => {
  const fallbackId = useId();

  const dragData: UAVDragData | undefined =
    id === undefined
      ? undefined
      : {
          uavId: id,
          preview: <div className={className}>{children}</div>,
        };
  const {
    isDragging,
    listeners,
    setNodeRef: setDraggableNodeRef,
  } = useDraggable({
    id: id ?? fallbackId,
    disabled: id === undefined,
    data: dragData,
  });

  const dropData: UAVDropData | undefined = onDrop
    ? { uavId: id, onDrop }
    : undefined;
  const {
    active,
    isOver,
    setNodeRef: setDroppableNodeRef,
  } = useDroppable({
    id: fallbackId,
    disabled: !onDrop,
    data: dropData,
  });
  const draggedUAVId = (active?.data.current as UAVDragData | undefined)?.uavId;
  const canDrop = draggedUAVId !== undefined && draggedUAVId !== id;

  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      setDraggableNodeRef(element);
      setDroppableNodeRef(element);
    },
    [setDraggableNodeRef, setDroppableNodeRef]
  );

  return (
    <div
      ref={ref}
      id={uavIdToDOMNodeId(id)}
      className={className}
      style={
        isDragging
          ? hiddenStyle
          : isOver && canDrop
            ? dropIndicatorStyle
            : undefined
      }
      {...rest}
      {...listeners}
    >
      {children}
    </div>
  );
};

export type DroneListItemProps = React.PropsWithChildren<
  Readonly<{
    className?: string;
    draggable?: boolean;
    fill?: boolean;
    onClick?: () => void;
    onDrop?: (id: string) => void;
    selected?: boolean;
    stretch?: boolean;
    verticalPadding?: boolean;
    uavId?: string;
  }>
>;

const DroneListItem = ({
  children,
  className,
  draggable,
  fill,
  onClick,
  onDrop,
  selected,
  stretch,
  uavId,
  verticalPadding,
}: DroneListItemProps): React.JSX.Element => {
  const classes = useStyles();
  const mergedClassNames = clsx(
    classes.root,
    className,
    onClick && classes.selectable,
    draggable && classes.draggable,
    selected && classes.selected,
    fill && classes.fill,
    stretch && classes.stretch,
    verticalPadding && classes.verticalPadding
  );
  return draggable || onDrop ? (
    <DragDropArea
      className={mergedClassNames}
      id={uavId}
      onClick={onClick}
      onDrop={onDrop}
    >
      {children}
    </DragDropArea>
  ) : (
    <div
      id={uavIdToDOMNodeId(uavId)}
      className={mergedClassNames}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default DroneListItem;

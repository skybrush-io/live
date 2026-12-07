import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type React from 'react';
import { useState } from 'react';

/**
 * Data attached to a UAV that can be dragged in the UAV list.
 */
export type UAVDragData = {
  /** ID of the UAV being dragged */
  uavId: string;

  /** Element to show under the pointer while the UAV is being dragged */
  preview: React.ReactNode;
};

/**
 * Data attached to an item of the UAV list that UAVs can be dropped on.
 */
export type UAVDropData = {
  /** ID of the UAV in the item, if any */
  uavId?: string;

  /** Called with the ID of the UAV dropped on the item */
  onDrop: (uavId: string) => void;
};

// Pointer movement needed before a drag starts; shorter movements are clicks
const DRAG_ACTIVATION_DISTANCE = 5;

type Props = Readonly<{
  children: React.ReactNode;
}>;

/**
 * Drag-and-drop context of the UAV list where the user can rearrange the
 * mission mapping by dragging UAVs onto other items.
 */
const UAVDragDropContext = ({ children }: Props) => {
  const [preview, setPreview] = useState<React.ReactNode>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE },
    })
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    const dragData = active.data.current as UAVDragData | undefined;
    setPreview(dragData?.preview ?? null);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setPreview(null);

    const dragData = active.data.current as UAVDragData | undefined;
    const dropData = over?.data.current as UAVDropData | undefined;
    if (dragData && dropData && dragData.uavId !== dropData.uavId) {
      dropData.onDrop(dragData.uavId);
    }
  };

  const handleDragCancel = () => {
    setPreview(null);
  };

  return (
    <DndContext
      collisionDetection={pointerWithin}
      sensors={sensors}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
      onDragStart={handleDragStart}
    >
      {children}
      {/* The dropped item may move to a different position or disappear, so
          the preview does not animate back to its original position */}
      <DragOverlay dropAnimation={null} style={{ cursor: 'grabbing' }}>
        {preview}
      </DragOverlay>
    </DndContext>
  );
};

export default UAVDragDropContext;

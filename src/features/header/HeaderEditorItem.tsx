import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import type React from 'react';

import HeaderEditorItemContent from './HeaderEditorItemContent';
import type { HeaderItem } from './types';

const styles = {
  root: {
    alignItems: 'stretch',
    borderRadius: 1,
    cursor: 'grab',
    display: 'flex',
    flexShrink: 0,
    outline: '1px dashed rgba(255, 255, 255, 0.3)',
    outlineOffset: -2,
    position: 'relative',
    '&:hover': {
      backgroundColor: 'action.hover',
    },
  },

  // The item stays in the list as a placeholder while its drag preview
  // follows the pointer
  dragging: {
    opacity: 0.5,
  },
} satisfies Record<string, SxProps<Theme>>;

type Props = Readonly<{
  item: HeaderItem;
  onClick: (event: React.MouseEvent<HTMLElement>, item: HeaderItem) => void;
}>;

/**
 * A single item of the header in edit mode that can be dragged around.
 */
const HeaderEditorItem = ({ item, onClick }: Props) => {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id });

  return (
    <Box
      ref={setNodeRef}
      sx={[styles.root, isDragging && styles.dragging]}
      style={{
        // Keep the item in the header while dragging
        transform: CSS.Translate.toString(
          transform ? { ...transform, y: 0 } : null
        ),
        transition,
      }}
      {...attributes}
      {...listeners}
      onClick={(event) => {
        onClick(event, item);
      }}
    >
      <HeaderEditorItemContent item={item} />
    </Box>
  );
};

export default HeaderEditorItem;

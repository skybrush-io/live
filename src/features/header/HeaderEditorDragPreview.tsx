import DeleteOutline from '@mui/icons-material/DeleteOutline';
import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

import HeaderEditorItemContent from './HeaderEditorItemContent';
import type { HeaderItem } from './types';

const styles = {
  root: {
    alignItems: 'stretch',
    backgroundColor: '#333',
    borderRadius: 1,
    boxShadow: 8,
    cursor: 'grabbing',
    display: 'flex',
    height: '100%',
    position: 'relative',
    transition: (theme) => theme.transitions.create('opacity'),
  },

  removing: {
    opacity: 0.5,
  },

  removeIndicator: {
    color: 'error.main',
    display: 'flex',
    filter: 'drop-shadow(0 1px 1px rgba(0, 0, 0, 0.5))',
    position: 'absolute',
    right: 4,
    top: 4,
    '& > svg': {
      fontSize: 16,
    },
  },
} satisfies Record<string, SxProps<Theme>>;

type Props = Readonly<{
  item: HeaderItem;

  /** Whether dropping the item at the current position removes it. */
  removing: boolean;
}>;

/**
 * Preview of a header item that follows the pointer while the item is being
 * dragged.
 */
const HeaderEditorDragPreview = ({ item, removing }: Props) => (
  <Box sx={[styles.root, removing && styles.removing]}>
    <HeaderEditorItemContent item={item} />
    {removing && (
      <Box sx={styles.removeIndicator}>
        <DeleteOutline />
      </Box>
    )}
  </Box>
);

export default HeaderEditorDragPreview;

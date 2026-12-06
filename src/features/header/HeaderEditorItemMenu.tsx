import Check from '@mui/icons-material/Check';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import { removeHeaderItem, setHeaderItemVisibility } from './slice';
import {
  HeaderDisplayContext,
  type HeaderItem,
  type HeaderItemVisibility,
} from './types';
import { HEADER_WIDGETS } from './widgets';

const VISIBILITY_OPTIONS = [
  {
    context: HeaderDisplayContext.OUTDOOR,
    labelKey: 'header.editor.visibility.outdoor',
  },
  {
    context: HeaderDisplayContext.INDOOR,
    labelKey: 'header.editor.visibility.indoor',
  },
];

type Props = Readonly<{
  anchorEl: HTMLElement | null;
  item: HeaderItem | null;
  onClose: () => void;
  removeHeaderItem: (id: string) => void;
  setHeaderItemVisibility: (payload: {
    id: string;
    visibility: HeaderItemVisibility;
  }) => void;
}>;

/**
 * Menu with the settings of a single item of the header in edit mode.
 */
const HeaderEditorItemMenu = ({
  anchorEl,
  item,
  onClose,
  removeHeaderItem,
  setHeaderItemVisibility,
}: Props) => {
  const { t } = useTranslation();

  const isEssential =
    item?.type === 'widget' && HEADER_WIDGETS[item.id].essential === true;

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl && item)}
      onClose={onClose}
    >
      {item?.type === 'widget' &&
        VISIBILITY_OPTIONS.map(({ context, labelKey }) => (
          <MenuItem
            key={context}
            disabled={isEssential}
            onClick={() => {
              setHeaderItemVisibility({
                id: item.id,
                visibility: {
                  ...item.visibility,
                  [context]: !item.visibility[context],
                },
              });
              onClose();
            }}
          >
            <ListItemIcon>
              {item.visibility[context] ? <Check fontSize='small' /> : null}
            </ListItemIcon>
            <ListItemText primary={t(labelKey)} />
          </MenuItem>
        ))}
      {item?.type === 'widget' && !isEssential && <Divider />}
      {item && !isEssential && (
        <MenuItem
          onClick={() => {
            removeHeaderItem(item.id);
            onClose();
          }}
        >
          <ListItemIcon>
            <DeleteOutline fontSize='small' />
          </ListItemIcon>
          <ListItemText primary={t('header.editor.remove')} />
        </MenuItem>
      )}
    </Menu>
  );
};

export default connect(
  // mapStateToProps
  null,
  // mapDispatchToProps
  { removeHeaderItem, setHeaderItemVisibility }
)(HeaderEditorItemMenu);

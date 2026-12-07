import Add from '@mui/icons-material/Add';
import Done from '@mui/icons-material/Done';
import RestartAlt from '@mui/icons-material/RestartAlt';
import Divider from '@mui/material/Divider';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import { GenericHeaderButton } from '@skybrush/mui-components';

import type { RootState } from '~/store/reducers';

import {
  selectHeaderWidgetsNotInLayout,
  isHeaderLayoutCustomized,
} from './selectors';
import {
  addHeaderSeparator,
  addHeaderWidget,
  resetHeaderLayout,
  setHeaderEditing,
} from './slice';
import { HEADER_WIDGETS } from './widgets';

type Props = Readonly<{
  canReset: boolean;
  unusedWidgetIds: string[];
  addHeaderSeparator: () => void;
  addHeaderWidget: (id: string) => void;
  resetHeaderLayout: () => void;
  setHeaderEditing: (value: boolean) => void;
}>;

/**
 * Buttons shown next to the header items in edit mode.
 */
const HeaderEditorToolbar = ({
  canReset,
  unusedWidgetIds,
  addHeaderSeparator,
  addHeaderWidget,
  resetHeaderLayout,
  setHeaderEditing,
}: Props) => {
  const { t } = useTranslation();
  const [addMenuAnchorEl, setAddMenuAnchorEl] = useState<HTMLElement | null>(
    null
  );

  const closeAddMenu = () => {
    setAddMenuAnchorEl(null);
  };

  return (
    <>
      <GenericHeaderButton
        tooltip={t('header.editor.add')}
        onClick={(event) => {
          setAddMenuAnchorEl(event.currentTarget);
        }}
      >
        <Add />
      </GenericHeaderButton>
      <GenericHeaderButton
        disabled={!canReset}
        tooltip={t('header.editor.reset')}
        onClick={resetHeaderLayout}
      >
        <RestartAlt />
      </GenericHeaderButton>
      <GenericHeaderButton
        tooltip={t('header.editor.done')}
        onClick={() => {
          setHeaderEditing(false);
        }}
      >
        <Done />
      </GenericHeaderButton>

      <Menu
        anchorEl={addMenuAnchorEl}
        open={Boolean(addMenuAnchorEl)}
        onClose={closeAddMenu}
      >
        <MenuItem
          onClick={() => {
            addHeaderSeparator();
            closeAddMenu();
          }}
        >
          {t('header.editor.separator')}
        </MenuItem>
        {unusedWidgetIds.length > 0 && <Divider />}
        {unusedWidgetIds.map((id) => (
          <MenuItem
            key={id}
            onClick={() => {
              addHeaderWidget(id);
              closeAddMenu();
            }}
          >
            {t(HEADER_WIDGETS[id].labelKey)}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    canReset: isHeaderLayoutCustomized(state),
    unusedWidgetIds: selectHeaderWidgetsNotInLayout(state),
  }),
  // mapDispatchToProps
  {
    addHeaderSeparator,
    addHeaderWidget,
    resetHeaderLayout,
    setHeaderEditing,
  }
)(HeaderEditorToolbar);

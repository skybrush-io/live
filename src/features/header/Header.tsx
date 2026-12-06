import Box from '@mui/material/Box';
import { connect } from 'react-redux';
import Shapeshifter from 'react-shapeshifter';

import PerspectiveBar from '~/features/perspectives/PerspectiveBar';
import { toggleSidebar } from '~/features/sidebar/actions';
import { isSidebarOpen } from '~/features/sidebar/selectors';
import { shouldSidebarBeShown } from '~/features/workbench/selectors';
import type { RootState } from '~/store/reducers';

import HeaderEditor from './HeaderEditor';
import HeaderWidgetRenderer from './HeaderWidgetRenderer';
import { isEditingHeader, selectVisibleHeaderItems } from './selectors';
import type { HeaderItem } from './types';
import { isSeparator } from './utils';

const style = {
  backgroundColor: '#333',
  flexGrow: 0,
  minHeight: 48,
};

const innerStyle = {
  display: 'flex',
  flexFlow: 'row nowrap',
};

type Props = {
  isEditing: boolean;
  isSidebarOpen: boolean;
  items: HeaderItem[];
  showSidebar?: boolean;
  toggleSidebar: () => void;
};

/**
 * Presentation component for the header at the top edge of the main
 * window.
 */
const Header = ({
  isEditing,
  isSidebarOpen,
  items,
  showSidebar,
  toggleSidebar,
}: Props) => (
  <div id='header' style={{ ...style, overflow: 'hidden' }}>
    <div id='header-inner' style={innerStyle}>
      {showSidebar && (
        <Shapeshifter
          color='#999'
          style={{ cursor: 'pointer' }}
          shape={isSidebarOpen ? 'close' : 'menu'}
          onClick={toggleSidebar}
        />
      )}

      <PerspectiveBar />
      <Box sx={{ pr: 0.5 }} />

      {isEditing ? (
        <HeaderEditor />
      ) : (
        items.map((item) =>
          isSeparator(item) ? (
            <hr key={item.id} />
          ) : (
            <HeaderWidgetRenderer key={item.id} id={item.id} />
          )
        )
      )}
    </div>
  </div>
);

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    sessionExpiresAt: state.session.expiresAt,
    isEditing: isEditingHeader(state),
    isSidebarOpen: isSidebarOpen(state),
    items: selectVisibleHeaderItems(state),
    showSidebar: shouldSidebarBeShown(state),
  }),
  // mapDispatchToProps
  { toggleSidebar }
)(Header);

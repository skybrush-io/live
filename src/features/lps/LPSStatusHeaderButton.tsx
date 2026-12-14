import LPSIcon from '@mui/icons-material/CellTower';
import { connect } from 'react-redux';

import { colorForStatus, Status } from '@skybrush/app-theme-mui';
import { GenericHeaderButton, SidebarBadge } from '@skybrush/mui-components';

import { isConnected } from '~/features/servers/selectors';
import type { RootState } from '~/store/reducers';

import {
  getLocalPositioningSystemAnchorCounts,
  getOverallLPSStatus,
} from './selectors';
import { showLPSSetupDialog } from './slice';

const BADGE_OFFSET = [24, 8];

const buttonStyle: React.CSSProperties = {
  justifyContent: 'space-between',
  textAlign: 'right',
  width: 72,
};

type Props = {
  anchorCounts: { active: number; total: number };
  isConnected: boolean;
  onClick: () => void;
  status: Status;
};

/**
 * Header button that shows the overall status of the local positioning
 * systems and opens the LPS setup dialog when clicked.
 */
const LPSStatusHeaderButton = ({
  anchorCounts,
  isConnected,
  onClick,
  status,
}: Props) => (
  <GenericHeaderButton
    disabled={!isConnected}
    label={
      isConnected && anchorCounts.total > 0
        ? `${anchorCounts.active}/${anchorCounts.total}`
        : '—'
    }
    style={buttonStyle}
    onClick={onClick}
  >
    <LPSIcon />
    <SidebarBadge
      anchor='topLeft'
      color={colorForStatus(status)}
      offset={BADGE_OFFSET}
      visible={isConnected && status !== Status.OFF}
    />
  </GenericHeaderButton>
);

export { LPSIcon };

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    anchorCounts: getLocalPositioningSystemAnchorCounts(state),
    isConnected: isConnected(state),
    status: getOverallLPSStatus(state),
  }),
  // mapDispatchToProps
  {
    onClick: showLPSSetupDialog,
  }
)(LPSStatusHeaderButton);

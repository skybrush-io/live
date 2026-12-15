import { connect } from 'react-redux';

import {
  GenericHeaderButton,
  LazyTooltip,
  SidebarBadge,
} from '@skybrush/mui-components';

import { isConnected } from '~/features/servers/selectors';
import RTKIcon from '~/icons/Satellite';
import type { RootState } from '~/store/reducers';

import PinnableTooltipContents from '~/components/header/PinnableTooltipContents';
import RTKStatusMiniList from './RTKStatusMiniList';
import {
  getNumberOfSatellites,
  getOverallRTKStatus,
  getSurveyStatus,
} from './selectors';
import { showRTKSetupDialog } from './slice';
import { useRTKStatusSubscription } from './subscription';
import type { RTKCorrectionStatus } from './types';
import { formatSurveyAccuracy, getColorOfRTKStatus } from './utils';

const BADGE_OFFSET = [24, 8];

const buttonStyle: React.CSSProperties = {
  justifyContent: 'space-between',
  textAlign: 'right',
  width: 96, // wide enough to show '88.8 cm'
};

type RTKStatusHeaderButtonProps = {
  isConnected: boolean;
  numSatellites: number;
  overallStatus: RTKCorrectionStatus;
  showRTKSetupDialog: () => void;
  surveyStatus: {
    accuracy?: number;
    active: boolean;
    supported: boolean;
    valid: boolean;
  };
};

const RTKStatusHeaderButton = ({
  isConnected,
  numSatellites,
  showRTKSetupDialog,
  overallStatus,
  surveyStatus,
}: RTKStatusHeaderButtonProps) => {
  useRTKStatusSubscription();

  const badgeColor = getColorOfRTKStatus(overallStatus);

  return (
    <LazyTooltip
      interactive
      content={
        <PinnableTooltipContents component='rtk-status-mini-list'>
          <RTKStatusMiniList />
        </PinnableTooltipContents>
      }
    >
      <GenericHeaderButton
        disabled={!isConnected}
        label={isConnected && numSatellites > 0 ? String(numSatellites) : '—'}
        secondaryLabel={
          surveyStatus.supported && typeof surveyStatus.accuracy === 'number'
            ? formatSurveyAccuracy(surveyStatus.accuracy, { max: 9 })
            : null
        }
        style={buttonStyle}
        onClick={showRTKSetupDialog}
      >
        <RTKIcon />
        <SidebarBadge
          anchor='topLeft'
          color={badgeColor}
          offset={BADGE_OFFSET}
          visible={Boolean(badgeColor)}
        />
      </GenericHeaderButton>
    </LazyTooltip>
  );
};

export { RTKIcon };

export default connect(
  // mapStateToProps
  (state: RootState) => ({
    isConnected: isConnected(state),
    numSatellites: getNumberOfSatellites(state),
    overallStatus: getOverallRTKStatus(state),
    surveyStatus: getSurveyStatus(state),
  }),
  // mapDispatchToProps
  {
    showRTKSetupDialog,
  }
)(RTKStatusHeaderButton);

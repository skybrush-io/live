import Navigation from '@mui/icons-material/Navigation';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import { colorForStatus, Status } from '@skybrush/app-theme-mui';
import {
  GenericHeaderButton,
  SidebarBadge,
  Tooltip,
} from '@skybrush/mui-components';

import { isConnected } from '~/features/servers/selectors';
import { getWindSpeedThresholds } from '~/features/settings/selectors';
import { usePeriodicSelector } from '~/hooks/usePeriodicSelector';
import type { WindSpeedThresholds } from '~/model/wind';
import { getMapViewRotationAngle } from '~/selectors/map';
import type { RootState } from '~/store/reducers';
import { formatSpeed } from '~/utils/formatting';
import {
  getCompassDirection,
  hasMeaningfulDirection,
  summarizeWindEstimates,
} from '~/utils/wind';
import type { WindSummary } from '~/utils/wind';

import { getActiveAndAwakeUAVIds, getUAVById } from './selectors';

const BADGE_OFFSET = [24, 8];

const buttonStyle: CSSProperties = {
  justifyContent: 'space-between',
  textAlign: 'right',
  width: 95,
};

const findWindSummary = (state: RootState): WindSummary =>
  summarizeWindEstimates(
    // Exclude sleeping UAVs because they most likely do not report a current estimate.
    getActiveAndAwakeUAVIds(state).flatMap((uavId) => {
      const wind = getUAVById(state, uavId)?.wind;
      return wind ? [wind] : [];
    })
  );

type WindSummaryTooltipProps = {
  summary: WindSummary;
};

const WindSummaryTooltip = ({ summary }: WindSummaryTooltipProps) => {
  const { t } = useTranslation();

  return (
    <>
      <div>
        {t('header.windSummary.average', {
          speed: formatSpeed(summary.meanSpeed, 1),
        })}
      </div>
      <div>
        {t('header.windSummary.max', {
          speed: formatSpeed(summary.maxSpeed, 1),
        })}
      </div>
      {hasMeaningfulDirection(summary) && (
        <div>
          {t('header.windSummary.direction', {
            direction: Math.round(summary.meanDirection) % 360,
            compass: t(
              `header.windSummary.compass.${getCompassDirection(summary.meanDirection)}`
            ),
          })}
        </div>
      )}
      <div>{t('header.windSummary.estimatedBy', { count: summary.count })}</div>
    </>
  );
};

type WindSummaryHeaderButtonProps = {
  isConnected: boolean;
  mapRotationAngle: number;
  thresholds: WindSpeedThresholds;
};

const WindSummaryHeaderButton = ({
  isConnected,
  mapRotationAngle,
  thresholds,
}: WindSummaryHeaderButtonProps) => {
  const { t } = useTranslation();
  const summary = usePeriodicSelector(
    findWindSummary,
    isConnected ? 1000 : null
  );

  const hasEstimate = isConnected && summary.count > 0;
  const hasDirection = hasEstimate && hasMeaningfulDirection(summary);

  const badgeStatus =
    summary.maxSpeed >= thresholds.error
      ? Status.ERROR
      : summary.maxSpeed >= thresholds.warning
        ? Status.WARNING
        : Status.OFF;
  const badgeVisible = hasEstimate && badgeStatus !== Status.OFF;

  // The icon points north when not rotated and the direction of the estimate
  // is where the wind blows _from_, so the arrow needs to be flipped. The map
  // rotation is subtracted to keep the arrow consistent with the map.
  const iconRotation = hasDirection
    ? summary.meanDirection + 180 - mapRotationAngle
    : 0;

  return (
    <Tooltip
      content={
        hasEstimate ? (
          <WindSummaryTooltip summary={summary} />
        ) : (
          t('header.windSummary.noEstimate')
        )
      }
    >
      <GenericHeaderButton
        disabled={!isConnected}
        label={hasEstimate ? formatSpeed(summary.meanSpeed, 1) : '—'}
        secondaryLabel={hasEstimate ? formatSpeed(summary.maxSpeed, 1) : '—'}
        style={buttonStyle}
      >
        <Navigation
          style={{
            opacity: hasDirection ? 1 : 0.4,
            transform: `rotate(${iconRotation}deg)`,
          }}
        />
        <SidebarBadge
          anchor='topLeft'
          color={badgeVisible ? colorForStatus(badgeStatus) : undefined}
          offset={BADGE_OFFSET}
          visible={badgeVisible}
        />
      </GenericHeaderButton>
    </Tooltip>
  );
};

export default connect((state: RootState) => ({
  isConnected: isConnected(state),
  mapRotationAngle: getMapViewRotationAngle(state),
  thresholds: getWindSpeedThresholds(state),
}))(WindSummaryHeaderButton);

import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { Status } from '@skybrush/app-theme-mui';
import { LabeledStatusLight } from '@skybrush/mui-components';

import {
  type LPSCalibrationTaskState,
  taskStatusToSemantics,
} from '~/features/tasks';

import {
  isLighthousePlacementStepInfo,
  isLighthouseReviewStepInfo,
  type LighthouseReviewStepInfo,
} from './types';

const ReviewSummary = ({
  comparison,
  converged,
  error,
  samples,
}: LighthouseReviewStepInfo) => {
  const { t } = useTranslation();
  const changes = Object.values(comparison ?? {});

  return (
    <Typography color='textSecondary' variant='body2'>
      {t('LighthouseCalibrationStatus.reviewSummary', {
        error: error.toFixed(4),
        samples,
      })}
      {!converged && ` ${t('LighthouseCalibrationStatus.notConverged')}`}
      {changes.length > 0 &&
        ` ${t('LighthouseCalibrationStatus.largestChange', {
          distance: Math.max(...changes.map((c) => c.distance)).toFixed(3),
          angle: Math.max(...changes.map((c) => c.angle)).toFixed(1),
        })}`}
    </Typography>
  );
};

type Props = {
  onAbort: () => void;
  onContinue: () => void;
  task: LPSCalibrationTaskState | undefined;
};

/**
 * Shows the state of the calibration of a Lighthouse positioning system and
 * the buttons to continue or abort the calibration when it waits for the user.
 */
const LighthouseCalibrationStatus = ({ onAbort, onContinue, task }: Props) => {
  const { t } = useTranslation();

  const status = task?.status;
  const progress = task?.progress;
  const object = progress?.object;
  const inProgress = status === 'running' || status === 'suspended';
  const isReview = isLighthouseReviewStepInfo(object);

  let label: string;
  if (!task) {
    label = t('LighthouseCalibrationStatus.idle');
  } else if (status === 'error') {
    label = task.error ?? t('LighthouseCalibrationStatus.failed');
  } else {
    label =
      progress?.message ??
      (status === 'success'
        ? t('LighthouseCalibrationStatus.success')
        : t('LighthouseCalibrationStatus.running'));
  }

  return (
    <Stack sx={{ minHeight: 48 }} spacing={1}>
      {/* status light with control buttons, and a progress bar below it */}
      <Stack>
        {/* minHeight needed to ensure that the appearance of the buttons does not change
         * the height of the stack */}
        <Stack
          direction='row'
          spacing={1}
          sx={{ alignItems: 'center', minHeight: 40 }}
        >
          <LabeledStatusLight
            noWrap={false}
            status={status ? taskStatusToSemantics(status) : Status.OFF}
            sx={{ flex: 1 }}
          >
            {label}
          </LabeledStatusLight>
          {status === 'suspended' && (
            <IconButton onClick={onContinue} color='success'>
              <Check />
            </IconButton>
          )}
          {inProgress && (
            <IconButton onClick={onAbort} color='error'>
              <Close />
            </IconButton>
          )}
        </Stack>

        {status === 'running' && (
          <LinearProgress
            value={progress?.percentage}
            variant={
              progress?.percentage === undefined
                ? 'indeterminate'
                : 'determinate'
            }
          />
        )}
      </Stack>

      {/* optional warning, if needed */}
      {status === 'suspended' &&
        isLighthousePlacementStepInfo(object) &&
        object.warning && (
          <Typography color='warning.main' variant='body2'>
            {object.warning}
          </Typography>
        )}

      {/* calibration result info, for review */}
      {status === 'suspended' && isReview && <ReviewSummary {...object} />}
    </Stack>
  );
};

export default LighthouseCalibrationStatus;

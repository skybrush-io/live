import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { connect } from 'react-redux';

import DroneAvatar from '~/components/uavs/DroneAvatar';
import { UAVSelectorWrapper } from '~/components/uavs/UAVSelector';
import { isConnected } from '~/features/servers/selectors';
import {
  cancelTask,
  type LPSCalibrationTaskState,
  resumeTask,
  startTask,
} from '~/features/tasks';
import {
  getSingleSelectedUAVId,
  getUAVIdList,
} from '~/features/uavs/selectors';
import type { AppDispatch, RootState } from '~/store/reducers';

import { getCalibrationTaskOfLocalPositioningSystem } from '../selectors';
import type { LocalPositioningSystem } from '../types';

import LighthouseCalibrationStatus from './LighthouseCalibrationStatus';

type CalibrationMethod = 'import' | 'estimate';

type OwnProps = {
  lps: LocalPositioningSystem;
};

type Props = OwnProps & {
  defaultUAVId: string | undefined;
  isConnected: boolean;
  onAbort: (suspended: boolean) => void;
  onContinue: () => void;
  onStart: (method: CalibrationMethod, uavId: string) => void;
  task: LPSCalibrationTaskState | undefined;
  uavIds: string[];
};

/**
 * Configuration and calibration UI of the Lighthouse positioning system of
 * Crazyflie drones.
 */
const LighthouseConfigurationPanel = ({
  defaultUAVId,
  isConnected,
  onAbort,
  onContinue,
  onStart,
  task,
  uavIds,
}: Props) => {
  const { t } = useTranslation();
  const [selectedUAVId, setSelectedUAVId] = useState<string>();

  const uavId =
    selectedUAVId && uavIds.includes(selectedUAVId)
      ? selectedUAVId
      : (defaultUAVId ?? uavIds.at(0));
  const inProgress = task?.status === 'running' || task?.status === 'suspended';
  const canStart = isConnected && uavId !== undefined && !inProgress;

  const startCalibration = (method: CalibrationMethod) => {
    if (uavId !== undefined) {
      onStart(method, uavId);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
        <UAVSelectorWrapper
          sortedByError
          onSelect={({ uavId }) => {
            setSelectedUAVId(uavId);
          }}
        >
          {(handleClick) => (
            // NOTE: `DroneAvatar` renders a fragment, so we wrap it with a `div`
            <div>
              <DroneAvatar
                variant='minimal'
                id={uavId}
                AvatarProps={
                  inProgress
                    ? undefined
                    : { onClick: handleClick, style: { cursor: 'pointer' } }
                }
              />
            </div>
          )}
        </UAVSelectorWrapper>
        <Box sx={{ flex: 1 }} />
        <Button
          disabled={!canStart}
          onClick={() => {
            startCalibration('import');
          }}
        >
          {t('LighthouseConfigurationPanel.importFromUAV')}
        </Button>
        <Button
          disabled={!canStart}
          onClick={() => {
            startCalibration('estimate');
          }}
        >
          {t('LighthouseConfigurationPanel.estimateGeometry')}
        </Button>
      </Stack>
      <LighthouseCalibrationStatus
        task={task}
        onAbort={() => {
          onAbort(task?.status === 'suspended');
        }}
        onContinue={onContinue}
      />
    </Stack>
  );
};

export default connect(
  // mapStateToProps
  (state: RootState, { lps }: OwnProps) => ({
    defaultUAVId: getSingleSelectedUAVId(state),
    isConnected: isConnected(state),
    task: getCalibrationTaskOfLocalPositioningSystem(state, lps.id),
    uavIds: getUAVIdList(state),
  }),
  // mapDispatchToProps
  (dispatch: AppDispatch, { lps }: OwnProps) => {
    const data = { type: 'lps-calibration', taskId: lps.id } as const;
    return {
      onAbort(suspended: boolean) {
        // A suspended Lighthouse calibration aborts gracefully when it is
        // resumed with a falsy value
        dispatch(suspended ? resumeTask(data, false) : cancelTask(data));
      },
      onContinue() {
        dispatch(resumeTask(data, true));
      },
      onStart(method: CalibrationMethod, uavId: string) {
        void dispatch(startTask({ ...data, params: { method, uav: uavId } }));
      },
    };
  }
)(LighthouseConfigurationPanel);

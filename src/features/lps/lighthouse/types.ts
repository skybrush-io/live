import { isRecord } from '~/utils/types';

/**
 * Type ID of the Lighthouse positioning system of Crazyflie drones.
 */
export const LIGHTHOUSE_LPS_TYPE = 'crazyflie-lighthouse';

/**
 * Steps of the Lighthouse geometry estimation in which the user has to place
 * or carry the drone.
 */
export type LighthousePlacementStep = 'origin' | 'x_axis' | 'xy_plane' | 'free';

/**
 * Details of a suspension of the Lighthouse geometry estimation in which the
 * user has to place or carry the drone.
 */
export type LighthousePlacementStepInfo = {
  step: LighthousePlacementStep;
  index: number;
  count: number;

  /** Explains why the previous attempt of the same step failed. */
  warning: string | null;

  /** Duration of the free movement, in seconds. */
  duration?: number;
};

/**
 * Details of the suspension of the Lighthouse geometry estimation in which the
 * user reviews the estimated geometry.
 */
export type LighthouseReviewStepInfo = {
  step: 'review';
  error: number;
  converged: boolean;
  samples: number;

  /**
   * Distance in metres and angle in degrees between the estimated and the
   * current pose of each base station, keyed by anchor ID.
   */
  comparison?: Record<string, { distance: number; angle: number }>;
};

export const isLighthousePlacementStepInfo = (
  value: unknown
): value is LighthousePlacementStepInfo =>
  isRecord(value) &&
  (value.step === 'origin' ||
    value.step === 'x_axis' ||
    value.step === 'xy_plane' ||
    value.step === 'free') &&
  typeof value.index === 'number' &&
  typeof value.count === 'number';

export const isLighthouseReviewStepInfo = (
  value: unknown
): value is LighthouseReviewStepInfo =>
  isRecord(value) &&
  value.step === 'review' &&
  typeof value.error === 'number' &&
  typeof value.converged === 'boolean' &&
  typeof value.samples === 'number';

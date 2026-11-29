/**
 * Horizontal wind estimate of a single UAV.
 */
export type WindEstimate = {
  /** Wind speed in m/s */
  speed: number;

  /**
   * Meteorological direction, i.e. the direction the wind blows from, in
   * degrees, measured clockwise from North.
   */
  direction: number;
};

/**
 * Wind speed thresholds, in m/s, above which the wind summary shows a warning
 * or an error.
 */
export type WindSpeedThresholds = {
  warning: number;
  error: number;
};

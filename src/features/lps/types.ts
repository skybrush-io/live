import type { QuaternionWXYZTuple, Vector3Tuple } from '@skybrush/math';

import type { ErrorCode } from '~/flockwave/errors';
import type { LocalPositioningSystemFeature } from '~/flockwave/types/lps';
import type { Identifier } from '~/utils/collections';

/**
 * A single anchor (base station, beacon etc.) of a local positioning system.
 */
export type Anchor = {
  id: Identifier;
  active: boolean;

  /** Position of the anchor in the frame of the LPS, in metres. */
  position?: Vector3Tuple;

  /**
   * Rotation from the frame of the anchor to the frame of the LPS. The front
   * of the anchor points towards the +X axis of the anchor frame.
   */
  attitude?: QuaternionWXYZTuple;

  errors: ErrorCode[];
};

/**
 * State of a local positioning system.
 */
export type LocalPositioningSystem = {
  id: Identifier;
  name: string;
  type: string;
  anchors: Anchor[];
  errors: ErrorCode[];
  features: LocalPositioningSystemFeature[];
};

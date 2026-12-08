import type { QuaternionWXYZTuple, Vector3Tuple } from "@skybrush/math";

/**
 * State of the anchor of a local positioning system, as sent by the server.
 */
export type AnchorState = {
  id: string;
  active: boolean;
  /** Position in millimetres */
  position: Vector3Tuple | null;
  attitude: QuaternionWXYZTuple | null;
  errors: number[];
};

/**
 * Optional features that a local positioning system may support.
 */
export type LocalPositioningSystemFeature = 'calibrate' | 'configure';

/**
 * State of a local positioning system, as sent by the server.
 */
export type LocalPositioningSystemState = {
  id: string;
  name: string;
  type: string;
  errors: number[];
  anchors: AnchorState[];
  features: LocalPositioningSystemFeature[];
};

/**
 * Body of an X-LPS-INF response or notification from the server.
 */
export type Response_XLPSINF = {
  status: Record<string, LocalPositioningSystemState>;
};

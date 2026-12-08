import type { QuaternionWXYZTuple, Vector3Tuple } from '@skybrush/math';

import { setLPSStateMultiple } from '~/features/lps/slice';
import type {
  LocalPositioningSystem,
  Anchor,
  PositioningSystemFeature,
} from '~/features/lps/types';
import type { AppDispatch } from '~/store/reducers';
import type { Identifier } from '~/utils/collections';

/**
 * State of the anchor of a local positioning system, as sent by the server.
 */
type AnchorStateFromServer = {
  id: string;
  active: boolean;
  /** Position in millimetres */
  position: Vector3Tuple | null;
  /** Unit quaternion in (w, x, y, z) order */
  attitude: QuaternionWXYZTuple | null;
  errors: number[];
};

/**
 * State of a local positioning system, as sent by the server.
 */
type LocalPositioningSystemStateFromServer = {
  id: string;
  name: string;
  type: string;
  errors: number[];
  anchors: AnchorStateFromServer[];
  features: PositioningSystemFeature[];
};

/**
 * Body of an X-LPS-INF response or notification from the server.
 */
export type Response_XLPSINF = {
  status: Record<Identifier, LocalPositioningSystemStateFromServer>;
};

const convertAnchor = ({
  id,
  active,
  attitude,
  errors,
  position,
}: AnchorStateFromServer): Anchor => ({
  id,
  active,
  attitude: attitude ?? undefined,
  errors: errors ?? [],
  position: position
    ? [position[0] / 1000, position[1] / 1000, position[2] / 1000]
    : undefined,
});

const convertLocalPositioningSystem = ({
  id,
  name,
  type,
  anchors,
  errors,
  features,
}: LocalPositioningSystemStateFromServer): LocalPositioningSystem => ({
  id,
  name,
  type,
  anchors: (anchors ?? []).map(convertAnchor),
  errors: errors ?? [],
  features: features ?? [],
});

/**
 * Handles an X-LPS-INF message from a Skybrush server and updates the
 * state of the Redux store appropriately.
 *
 * @param body - The body of the X-LPS-INF message
 * @param dispatch - The dispatch function of the Redux store
 */
export function handlePositioningSystemInformationMessage(
  body: Response_XLPSINF,
  dispatch: AppDispatch
): void {
  const states: Record<Identifier, LocalPositioningSystem> = {};

  for (const [id, lps] of Object.entries(body.status ?? {})) {
    states[id] = convertLocalPositioningSystem(lps);
  }

  dispatch(setLPSStateMultiple(states));
}

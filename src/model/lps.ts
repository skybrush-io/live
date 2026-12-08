import { setLPSStateMultiple } from '~/features/lps/slice';
import type { Anchor, LocalPositioningSystem } from '~/features/lps/types';
import type {
  AnchorState as AnchorStateFromServer,
  LocalPositioningSystemState as LocalPositioningSystemStateFromServer,
  Response_XLPSINF,
} from '~/flockwave/types/lps';
import type { AppDispatch } from '~/store/reducers';
import type { Identifier } from '~/utils/collections';

/**
 * Type alias for the configuration of an arbitrary local positioning system.
 */
export type LocalPositioningSystemConfiguration = Record<string, unknown>;

/**
 * Converts the state of an anchor, as sent by the server, to the format used
 * in the Redux store.
 */
export const convertAnchorFromServer = ({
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
  anchors: (anchors ?? []).map(convertAnchorFromServer),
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

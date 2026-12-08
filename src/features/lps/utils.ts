import { type Draft } from '@reduxjs/toolkit';

import { type Collection } from '~/utils/collections';

import { type LocalPositioningSystem } from './types';

/**
 * Function that updates the state of a local positioning system with the
 * given ID in a collection.
 *
 * @param collection - The collection of local positioning systems to modify
 * @param id - The identifier of the local positioning system to update
 * @param properties - The new properties of the local positioning system
 */
export function updateStateOfLocalPositioningSystem(
  collection: Draft<Collection<LocalPositioningSystem>>,
  id: LocalPositioningSystem['id'],
  properties: Partial<Omit<LocalPositioningSystem, 'id'>>
): void {
  const lps = collection.byId[id];

  if (lps) {
    Object.assign(lps, properties);
  } else {
    collection.byId[id] = Object.assign(
      {
        id,
        name: id,
        type: '',
        anchors: [],
        errors: [],
        features: [],
      },
      properties
    );
    collection.order.push(id);
  }
}

import {
  type HeaderDisplayContext,
  type HeaderItem,
  type HeaderSeparatorItem,
  type StoredHeaderItem,
} from './types';

/**
 * Returns whether the given header item is a separator.
 */
export const isSeparator = <T extends StoredHeaderItem>(
  item: T | undefined
): item is Extract<T, HeaderSeparatorItem> => item?.type === 'separator';

/**
 * Creates the header layout from the nested widget ID arrays used in the
 * configuration. Groups are separated by separators.
 */
export const createHeaderLayoutFromGroups = (
  groups: string[][]
): StoredHeaderItem[] =>
  groups.flatMap((group, index) => [
    ...(index > 0
      ? [{ type: 'separator' as const, id: `separator:${index}` }]
      : []),
    ...group.map((id) => ({ type: 'widget' as const, id })),
  ]);

/**
 * Returns whether a header item should be shown in the given display context.
 */
export const isHeaderItemVisibleInContext = (
  item: HeaderItem,
  context: HeaderDisplayContext
): boolean => isSeparator(item) || item.visibility[context];

/**
 * Returns the index of the header item (widget or separator) with the given
 * ID in a header layout, or -1 if there is no such item.
 */
export const findHeaderItemIndexById = (
  layout: ReadonlyArray<{ id: string }>,
  id: string
): number => layout.findIndex((item) => item.id === id);

/**
 * Removes leading, trailing and consecutive separators from a header layout.
 * These can appear when the widgets between them are hidden.
 */
export const removeRedundantSeparators = (
  items: HeaderItem[]
): HeaderItem[] => {
  const result: HeaderItem[] = [];

  for (const item of items) {
    const isRedundant =
      isSeparator(item) && (result.length === 0 || isSeparator(result.at(-1)));
    if (!isRedundant) {
      result.push(item);
    }
  }

  if (isSeparator(result.at(-1))) {
    result.pop();
  }

  return result;
};

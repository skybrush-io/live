/**
 * Contexts in which a header widget may be shown or hidden. The context is
 * determined by the environment type (indoor or outdoor).
 */
export enum HeaderDisplayContext {
  OUTDOOR = 'outdoor',
  INDOOR = 'indoor',
}

/**
 * Specifies whether a header widget is shown in each display context.
 */
export type HeaderItemVisibility = Record<HeaderDisplayContext, boolean>;

/**
 * Header item that renders a widget from the header widget registry.
 * The ID of the item is the same as the ID of the widget.
 */
export type HeaderWidgetItem = {
  type: 'widget';
  id: string;
  visibility: HeaderItemVisibility;
};

/**
 * Header item that renders a vertical separator.
 */
export type HeaderSeparatorItem = {
  type: 'separator';
  id: string;
};

export type HeaderItem = HeaderWidgetItem | HeaderSeparatorItem;

/**
 * Header widget item as stored in the state. The visibility is stored only if
 * the user has changed it; the default visibility of the widget applies
 * otherwise.
 */
export type StoredHeaderWidgetItem = Omit<HeaderWidgetItem, 'visibility'> & {
  visibility?: HeaderItemVisibility;
};

export type StoredHeaderItem = StoredHeaderWidgetItem | HeaderSeparatorItem;

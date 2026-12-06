import { HEADER_WIDGETS } from './widgets';

type Props = Readonly<{
  id: string;
}>;

/**
 * Renders the header widget with the given ID.
 */
const HeaderWidgetRenderer = ({ id }: Props) => {
  const Widget = HEADER_WIDGETS[id].component;
  return <Widget />;
};

export default HeaderWidgetRenderer;

import type { CSSProperties } from 'react';

// `makeStyles` from @material-ui cannot be used, as `GenericHeaderButton`
// doesn't merge its own classes with the provided `className` from outside.
export const buttonStyle: CSSProperties = {
  justifyContent: 'space-between',
  textAlign: 'right',
  width: 95,
};

export const iconContainerStyle: CSSProperties = {
  width: 24,
  marginTop: -10,

  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 4,
};

export const typeIndicatorStyle: CSSProperties = {
  fontSize: 11,
  fontWeight: 'bold',
  textTransform: 'uppercase',
  textAlign: 'center',
  userSelect: 'none',
};

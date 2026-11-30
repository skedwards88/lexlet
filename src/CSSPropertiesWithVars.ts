export type CSSPropertiesWithVars = React.CSSProperties &
  Record<`--${string}`, string | number>;

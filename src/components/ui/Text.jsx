import { createTextStyle } from '../../styles/typography';

export default function Text({
  as: Component = 'span',
  variant = 'body',
  style = {},
  children,
  ...props
}) {
  return (
    <Component style={createTextStyle(variant, style)} {...props}>
      {children}
    </Component>
  );
}

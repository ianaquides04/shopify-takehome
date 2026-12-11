import Icon from './Icon.jsx';
import { Link } from '../../lib/router.js';

/* variant: default | accent | ghost | danger     size: md | sm */
export default function Button({
  variant = 'default',
  size = 'md',
  icon,
  iconAfter,
  to,
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const classes = `btn btn--${variant} btn--${size} ${className}`.trim();
  const content = (
    <>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      <span>{children}</span>
      {iconAfter && <Icon name={iconAfter} size={size === 'sm' ? 16 : 18} className="btn__arrow" />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  );
}

export function IconButton({ icon, label, size = 20, className = '', ...rest }) {
  return (
    <button type="button" className={`icon-btn ${className}`.trim()} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  );
}

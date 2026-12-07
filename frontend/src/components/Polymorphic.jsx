import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

/**
 * Polymorphic Surface container supporting glass, recessed, crimson, and cobalt variants.
 * Renders any semantic HTML element or component via the `as` prop.
 */
export function Surface({
  as: Component = 'div',
  variant = 'glass',
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'poly-surface',
    `poly-surface--${variant}`,
    interactive ? 'is-interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}

/**
 * Polymorphic ActionButton component morphing between crimson, cobalt, cream, and ghost styles.
 */
export function ActionButton({
  as: Component = 'button',
  variant = 'crimson',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  const classes = ['poly-btn', `poly-btn--${variant}`, `poly-btn--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}

/**
 * Semantic StatusBadge synced with Figma StatusBadge ComponentSet.
 */
export function StatusBadge({ status = 'PENDING', label }) {
  const normalized = String(status).toUpperCase();
  const variant =
    normalized === 'APPROVED'
      ? 'approved'
      : normalized === 'REJECTED'
      ? 'rejected'
      : normalized === 'VERIFIED'
      ? 'verified'
      : 'pending';

  return (
    <span className={`status-pill status-pill--${variant}`}>
      <span className="status-pill__dot" />
      {label || normalized}
    </span>
  );
}

/**
 * Polymorphic FormField wrapping label, recessed input/select/textarea, and optional error message.
 */
export function FormField({ label, error, as = 'input', className = '', children, ...props }) {
  const Control = as;
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <Control className={`field-control ${error ? 'has-error' : ''} ${className}`} {...props}>
        {children}
      </Control>
      {error && (
        <div style={{ marginTop: 4, fontSize: '0.78rem', color: 'var(--crimson-primary)', fontWeight: 600 }}>
          {error}
        </div>
      )}
    </div>
  );
}

/**
 * Fixed ambient blurred red & cobalt orbs creating refraction behind frosted cream glass surfaces.
 */
export function AmbientBackdrop() {
  return (
    <div className="ambient-canvas" aria-hidden="true">
      <div className="ambient-orb orb-crimson-1" />
      <div className="ambient-orb orb-crimson-2" />
      <div className="ambient-orb orb-cobalt-hint" />
    </div>
  );
}

/**
 * Top floating frosted cream glass navigation bar.
 */
export function TopBrandBar({ subtitle, rightSlot }) {
  return (
    <Surface as="header" variant="glass" className="top-glass-bar">
      <Link
        to="/"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          textDecoration: 'none',
          color: 'inherit',
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            display: 'grid',
            placeItems: 'center',
            background: 'var(--crimson-soft)',
            border: '1px solid rgba(185, 28, 28, 0.25)',
          }}
        >
          <Shield size={20} color="var(--crimson-primary)" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-ink)' }}>
            CrimsonVault · Loan Studio
          </div>
          {subtitle && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{subtitle}</div>
          )}
        </div>
      </Link>
      {rightSlot && <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{rightSlot}</div>}
    </Surface>
  );
}

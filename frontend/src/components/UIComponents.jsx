import React from 'react';

/**
 * Modern Card Component - Professional & Reusable
 */
export function CardModern({ 
  children, 
  className = '', 
  elevated = false, 
  hover = true,
  ...props 
}) {
  return (
    <div 
      className={`card-modern ${elevated ? 'card-elevated' : ''} ${hover ? '' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Avatar Component - Scalable & Professional
 */
export function Avatar({ 
  name = '', 
  size = 'md', 
  className = '', 
  status = null,
  ...props 
}) {
  const sizeClass = `avatar-${size}`;
  const initial = name?.charAt(0)?.toUpperCase() || '?';
  
  return (
    <div 
      className={`avatar ${sizeClass} ${status ? 'avatar-status' : ''} ${className}`}
      title={name}
      {...props}
    >
      {initial}
    </div>
  );
}

/**
 * Badge Component - Modern & Colorful
 */
export function BadgeModern({ 
  children, 
  variant = 'primary', 
  animated = false,
  icon = null,
  className = '',
  ...props 
}) {
  return (
    <span 
      className={`badge-modern badge-${variant} ${animated ? 'badge-pulse' : ''} ${className}`}
      {...props}
    >
      {icon && <i className={`bi bi-${icon} me-1`} />}
      {children}
    </span>
  );
}

/**
 * Icon Box Component - Professional Icons
 */
export function IconBox({ 
  icon = '', 
  variant = 'primary', 
  size = 'md',
  className = '',
  ...props 
}) {
  const sizeClass = size === 'lg' ? 'fs-4' : size === 'sm' ? 'fs-5' : 'fs-5';
  
  return (
    <div 
      className={`icon-box ${variant} ${className}`}
      {...props}
    >
      <i className={`bi bi-${icon} ${sizeClass}`} />
    </div>
  );
}

/**
 * Stat Card Component - For Metrics Display
 */
export function StatCard({ 
  value = 0, 
  label = '', 
  icon = null,
  trend = null,
  className = '',
  ...props 
}) {
  return (
    <div className={`stat-card ${className}`} {...props}>
      {icon && <IconBox icon={icon} variant="primary" />}
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {trend && (
        <small className={trend.positive ? 'text-success' : 'text-danger'}>
          <i className={`bi bi-arrow-${trend.positive ? 'up' : 'down'}`} /> {trend.value}%
        </small>
      )}
    </div>
  );
}

/**
 * Button Component - Modern & Interactive
 */
export function ButtonModern({ 
  children, 
  variant = 'primary', 
  size = 'md',
  icon = null,
  iconPosition = 'left',
  isLoading = false,
  className = '',
  ...props 
}) {
  const sizeClass = `btn-${size}`;
  const variantClass = `btn-${variant}-modern`;
  
  const buttonContent = (
    <>
      {isLoading ? (
        <span className="spinner-border spinner-border-sm me-2" style={{ width: '16px', height: '16px' }} />
      ) : icon && iconPosition === 'left' ? (
        <i className={`bi bi-${icon}`} />
      ) : null}
      {children}
      {icon && iconPosition === 'right' && <i className={`bi bi-${icon}`} />}
    </>
  );
  
  return (
    <button 
      className={`btn-modern ${variantClass} ${sizeClass} ${className}`}
      disabled={isLoading}
      {...props}
    >
      {buttonContent}
    </button>
  );
}

/**
 * Section Header Component - For Page Sections
 */
export function SectionHeader({ 
  title = '', 
  subtitle = '',
  action = null,
  className = ''
}) {
  return (
    <div className={`section-header ${className} d-flex justify-content-between align-items-start`}>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

/**
 * Empty State Component - Professional Empty States
 */
export function EmptyState({ 
  icon = 'inbox', 
  title = 'No items found', 
  description = 'Try adjusting your search criteria',
  action = null,
  className = ''
}) {
  return (
    <div className={`card-modern text-center py-5 ${className}`}>
      <i className={`bi bi-${icon}`} style={{ fontSize: '3rem', opacity: 0.2 }} />
      <p className="fw-semibold text-muted mt-3 mb-2">{title}</p>
      <p className="text-muted small mb-3">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

/**
 * Loading State Component - Professional Loading
 */
export function LoadingState({ 
  message = 'Loading...',
  className = ''
}) {
  return (
    <div className={`text-center py-5 ${className}`}>
      <div className="spinner-border text-primary mb-3" style={{ width: '40px', height: '40px' }} />
      <p className="text-muted">{message}</p>
    </div>
  );
}

/**
 * Group Card Component - Specialized for Group Display
 */
export function GroupCard({ 
  group = {}, 
  onJoin = null,
  onViewDetails = null,
  className = '',
  ...props 
}) {
  return (
    <CardModern className={`card-elevated hover-lift ${className}`} {...props}>
      <div className="p-4">
        {/* Header with badge */}
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h6 className="fw-bold mb-1">{group.groupName}</h6>
            <BadgeModern variant={group.privacy === 'PUBLIC' ? 'primary' : 'warning'}>
              {group.privacy}
            </BadgeModern>
          </div>
          <BadgeModern variant="secondary" icon="people">{group.memberCount || 0}</BadgeModern>
        </div>

        {/* Description */}
        <p className="text-muted small mb-3">{group.description}</p>

        {/* Course */}
        <div className="mb-3">
          <small className="text-muted">
            <i className="bi bi-book me-1" />
            {group.courseName || 'No course'}
          </small>
        </div>

        {/* Footer with buttons */}
        <div className="d-flex gap-2">
          {onViewDetails && (
            <ButtonModern 
              variant="secondary" 
              size="sm"
              onClick={onViewDetails}
              className="flex-grow-1"
            >
              <i className="bi bi-eye me-1" />View
            </ButtonModern>
          )}
          {onJoin && (
            <ButtonModern 
              variant="primary" 
              size="sm"
              onClick={onJoin}
              className="flex-grow-1"
            >
              <i className="bi bi-plus-circle me-1" />Join
            </ButtonModern>
          )}
        </div>
      </div>
    </CardModern>
  );
}

/**
 * Info Alert Component - Professional Alerts
 */
export function AlertInfo({ 
  variant = 'info',
  title = '',
  children,
  icon = null,
  dismissible = false,
  onClose = null,
  className = ''
}) {
  return (
    <div 
      className={`alert alert-${variant} rounded-lg border-0 d-flex gap-3 align-items-start ${className}`}
      style={{ backgroundColor: `rgba(99, 102, 241, 0.05)`, borderLeft: `4px solid rgba(99, 102, 241, 0.3)` }}
    >
      {icon && <IconBox icon={icon} variant={variant} />}
      <div className="flex-grow-1">
        {title && <strong>{title}</strong>}
        {children}
      </div>
      {dismissible && (
        <button 
          type="button" 
          className="btn-close" 
          onClick={onClose}
          aria-label="Close"
        />
      )}
    </div>
  );
}

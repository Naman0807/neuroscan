import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

const FuturisticBadge: React.FC<BadgeProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className,
  icon
}) => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full transition-all duration-200';
  
  const variants = {
    primary: 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800',
    secondary: 'bg-secondary-100 dark:bg-secondary-900/20 text-secondary-700 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-800',
    success: 'bg-success-100 dark:bg-success-900/20 text-success-700 dark:text-success-300 border border-success-200 dark:border-success-800',
    warning: 'bg-warning-100 dark:bg-warning-900/20 text-warning-700 dark:text-warning-300 border border-warning-200 dark:border-warning-800',
    error: 'bg-error-100 dark:bg-error-900/20 text-error-700 dark:text-error-300 border border-error-200 dark:border-error-800',
    info: 'bg-neutral-100 dark:bg-neutral-900/20 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'
  };
  
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base'
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <span className={cn(
      baseClasses,
      variants[variant],
      sizes[size],
      className
    )}>
      {icon && (
        <span className={cn(iconSizes[size], 'mr-1.5')}>
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default FuturisticBadge;
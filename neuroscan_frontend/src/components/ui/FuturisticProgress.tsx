import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;
  max?: number;
  variant?: 'primary' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  className?: string;
}

const FuturisticProgress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  variant = 'primary',
  size = 'md',
  showLabel = false,
  label,
  animated = true,
  className
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  const baseClasses = 'w-full rounded-full overflow-hidden';
  
  const variants = {
    primary: 'bg-neutral-200 dark:bg-neutral-700',
    success: 'bg-success-200 dark:bg-success-900/30',
    warning: 'bg-warning-200 dark:bg-warning-900/30',
    error: 'bg-error-200 dark:bg-error-900/30'
  };
  
  const sizes = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };
  
  const fillVariants = {
    primary: 'bg-gradient-to-r from-primary-500 to-secondary-500',
    success: 'bg-gradient-to-r from-success-500 to-success-600',
    warning: 'bg-gradient-to-r from-warning-500 to-warning-600',
    error: 'bg-gradient-to-r from-error-500 to-error-600'
  };

  return (
    <div className={cn('space-y-2', className)}>
      {(label || showLabel) && (
        <div className="flex items-center justify-between text-sm">
          {label && (
            <span className="font-medium text-neutral-700 dark:text-neutral-300">
              {label}
            </span>
          )}
          {showLabel && (
            <span className="text-neutral-600 dark:text-neutral-400">
              {percentage.toFixed(1)}%
            </span>
          )}
        </div>
      )}
      
      <div className={cn(baseClasses, variants[variant], sizes[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            fillVariants[variant],
            animated && 'animate-shimmer'
          )}
          style={{ 
            width: `${percentage}%`,
            backgroundImage: animated ? `linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)` : undefined,
            backgroundSize: animated ? '200% 100%' : undefined
          }}
        />
      </div>
    </div>
  );
};

export default FuturisticProgress;
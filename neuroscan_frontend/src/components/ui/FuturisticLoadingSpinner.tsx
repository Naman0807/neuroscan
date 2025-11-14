import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  className?: string;
  text?: string;
}

const FuturisticLoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  variant = 'primary',
  className,
  text
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };
  
  const borderSizes = {
    sm: 'border-2',
    md: 'border-3',
    lg: 'border-4',
    xl: 'border-4'
  };

  const variants = {
    primary: 'border-primary-200 border-t-primary-500',
    secondary: 'border-secondary-200 border-t-secondary-500',
    success: 'border-success-200 border-t-success-500',
    warning: 'border-warning-200 border-t-warning-500',
    error: 'border-error-200 border-t-error-500'
  };

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div className="flex flex-col items-center space-y-3">
        <div className={cn(
          'rounded-full animate-spin',
          sizes[size],
          borderSizes[size],
          variants[variant]
        )} />
        {text && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400 animate-pulse">
            {text}
          </p>
        )}
      </div>
    </div>
  );
};

export default FuturisticLoadingSpinner;
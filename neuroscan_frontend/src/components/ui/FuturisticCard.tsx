import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'gradient' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  glow?: boolean;
}

const FuturisticCard = React.forwardRef<HTMLDivElement, CardProps>(
  ({ 
    className, 
    variant = 'default', 
    padding = 'md',
    hover = false,
    glow = false,
    children, 
    ...props 
  }, ref) => {
    const baseClasses = 'rounded-2xl transition-all duration-300';
    
    const variants = {
      default: 'bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-md',
      glass: 'glass-card',
      gradient: 'bg-gradient-to-br from-primary-500/10 to-secondary-500/10 border border-primary-200 dark:border-primary-800 backdrop-blur-sm',
      elevated: 'bg-white dark:bg-neutral-800 shadow-xl border border-neutral-100 dark:border-neutral-700'
    };
    
    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
      xl: 'p-10'
    };
    
    const hoverClasses = hover ? 'hover:scale-105 hover:shadow-lg' : '';
    const glowClasses = glow ? 'shadow-glow hover:shadow-glow-lg' : '';

    return (
      <div
        className={cn(
          baseClasses,
          variants[variant],
          paddings[padding],
          hoverClasses,
          glowClasses,
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

FuturisticCard.displayName = 'FuturisticCard';

export default FuturisticCard;
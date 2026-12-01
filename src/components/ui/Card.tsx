/**
 * Work2Job - Card Components
 * Componentes de tarjeta base del design system
 */

'use client';

import React, { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/core/design-system';

// ============================================
// BASE CARD
// ============================================

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'hover' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, variant = 'default', padding = 'md', className, ...props }, ref) => {
    const baseStyles = 'bg-white border rounded-xl overflow-hidden transition-shadow duration-normal';

    const variantStyles = {
      default: 'border-navy-200 hover:shadow-md',
      hover: 'border-navy-200 hover:shadow-lg hover:-translate-y-0.5',
      elevated: 'border-navy-200 shadow-lg',
      outlined: 'border-2 border-navy-200',
    };

    const paddingStyles = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    return (
      <div
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], paddingStyles[padding], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// ============================================
// CARD HEADER
// ============================================

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

// ============================================
// CARD TITLE
// ============================================

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ children, className, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-lg font-semibold text-navy-950', className)} {...props}>
      {children}
    </h3>
  )
);

CardTitle.displayName = 'CardTitle';

// ============================================
// CARD DESCRIPTION
// ============================================

interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ children, className, ...props }, ref) => (
    <p ref={ref} className={cn('mt-1 text-sm text-navy-500', className)} {...props}>
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

// ============================================
// CARD CONTENT
// ============================================

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('', className)} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

// ============================================
// CARD FOOTER
// ============================================

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('mt-4 pt-4 border-t border-navy-100 flex items-center', className)} {...props}>
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';

// ============================================
// SPECIALIZED CARDS
// ============================================

// Metric Card
interface MetricCardProps {
  title: string;
  value: string | number;
  change?: { value: number; label: string; positive: boolean };
  icon?: React.ReactNode;
  iconColor?: 'navy' | 'accent' | 'amber' | 'red';
}

function MetricCard({ title, value, change, icon, iconColor = 'navy' }: MetricCardProps) {
  const iconColors = {
    navy: 'bg-navy-100 text-navy-600',
    accent: 'bg-accent-100 text-accent-600',
    amber: 'bg-amber-100 text-amber-600',
    red: 'bg-red-100 text-red-600',
  };

  return (
    <Card variant="hover" padding="md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-navy-600">{title}</p>
          <p className="mt-1 text-2xl font-bold text-navy-950">{value}</p>
          {change && (
            <div className="mt-2 flex items-center gap-1">
              <span className={cn('text-sm font-medium', change.positive ? 'text-accent-600' : 'text-red-600')}>
                {change.positive ? '+' : ''}{change.value}%
              </span>
              <span className="text-sm text-navy-500">{change.label}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn('p-3 rounded-xl', iconColors[iconColor])}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}

// Action Card
interface ActionCardProps {
  title: string;
  description: string;
  action: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' | 'outline' };
  icon?: React.ReactNode;
  disabled?: boolean;
}

function ActionCard({ title, description, action, icon, disabled }: ActionCardProps) {
  return (
    <Card variant="outlined" padding="md">
      <div className="flex items-start gap-4">
        {icon && <div className="flex-shrink-0 p-2 bg-navy-50 rounded-lg text-navy-600">{icon}</div>}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-navy-950">{title}</h4>
          <p className="mt-1 text-sm text-navy-500">{description}</p>
        </div>
        <Button
          variant={action.variant ?? 'primary'}
          size="sm"
          onClick={action.onClick}
          disabled={disabled}
        >
          {action.label}
        </Button>
      </div>
    </Card>
  );
}

// Stats Card
interface StatsCardProps {
  stat: {
    label: string;
    value: string | number;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
  }[];
  columns?: 2 | 3 | 4;
}

function StatsCard({ stat, columns = 3 }: StatsCardProps) {
  return (
    <Card padding="md">
      <div className={cn('grid gap-4', {
        'grid-cols-2': columns === 2,
        'grid-cols-3': columns === 3,
        'grid-cols-4': columns === 4,
      })}>
        {stat.map((s, i) => (
          <div key={i} className="text-center">
            <p className="text-2xl font-bold text-navy-950">{s.value}</p>
            <p className="text-sm text-navy-500">{s.label}</p>
            {s.trend && s.trendValue && (
              <div className={cn('mt-1 flex items-center justify-center gap-1 text-sm font-medium', {
                'text-accent-600': s.trend === 'up',
                'text-red-600': s.trend === 'down',
                'text-navy-500': s.trend === 'neutral',
              })}>
                {s.trend === 'up' && <span>↑</span>}
                {s.trend === 'down' && <span>↓</span>}
                {s.trend === 'neutral' && <span>→</span>}
                <span>{s.trendValue}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

// ============================================
// EXPORTS
// ============================================

import Button from './Button';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, MetricCard, ActionCard, StatsCard };
export type { CardProps, CardHeaderProps, CardTitleProps, CardDescriptionProps, CardContentProps, CardFooterProps };
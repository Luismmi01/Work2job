/**
 * Work2Job - Components Exports
 * Exportaciones centralizadas de todos los componentes UI
 */

export { default as Button } from './ui/Button';
export type { ButtonProps } from './ui/Button';

export { Input, Textarea } from './ui/Input';
export type { InputProps, TextareaProps } from './ui/Input';

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  MetricCard,
  ActionCard,
  StatsCard,
} from './ui/Card';
export type {
  CardProps,
  CardHeaderProps,
  CardTitleProps,
  CardDescriptionProps,
  CardContentProps,
  CardFooterProps,
} from './ui/Card';

// Layouts compartidos
export { AppShell } from './layout/AppShell';
export type { AppShellProps, AppShellNavItem } from './layout/AppShell';

// Secciones de landing
export { PanelsSection } from './landing/PanelsSection';
export { VisitsChart } from './landing/VisitsChart';
export type { VisitsChartProps } from './landing/VisitsChart';

// Re-export design system utilities
export * from '@/core/design-system';
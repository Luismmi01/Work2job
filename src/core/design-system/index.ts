/**
 * Work2Job - Design System
 * Componentes UI base, tokens y utilidades de estilo
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'MXN', locale = 'es-MX'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + '...';
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// ============================================
// DESIGN TOKENS
// ============================================

export const tokens = {
  colors: {
    navy: {
      50: '#f0f4f9',
      100: '#dce4ef',
      200: '#bccadf',
      300: '#8fa8ca',
      400: '#6583b0',
      500: '#446196',
      600: '#344d7a',
      700: '#2c3e63',
      800: '#263352',
      900: '#222d45',
      950: '#0A2540',
    },
    accent: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
    },
    surface: {
      DEFAULT: '#ffffff',
      hover: '#f8fafc',
      border: '#e2e8f0',
    },
    text: {
      primary: '#0A2540',
      secondary: '#344d7a',
      muted: '#64748b',
      inverse: '#ffffff',
    },
  },
  spacing: {
    0: '0',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
    20: '5rem',
    24: '6rem',
  },
  borderRadius: {
    none: '0',
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },
  transitions: {
    fast: '150ms cubic-bezier(0, 0, 0.2, 1)',
    normal: '200ms cubic-bezier(0, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0, 0, 0.2, 1)',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  zIndex: {
    hide: -1,
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    modal: 1300,
    popover: 1400,
    tooltip: 1500,
    toast: 1700,
  },
} as const;

// ============================================
// COMPONENT VARIANTS
// ============================================

export const buttonVariants = {
  base: 'inline-flex items-center justify-center gap-2 font-medium rounded-lg px-4 py-2.5 transition-all duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
  variants: {
    primary: 'bg-navy-950 text-white hover:bg-navy-800 active:bg-navy-900 focus-visible:ring-navy-500',
    secondary: 'bg-white text-navy-950 border border-navy-200 hover:bg-navy-50 active:bg-navy-100 focus-visible:ring-navy-500',
    outline: 'border-2 border-navy-950 text-navy-950 hover:bg-navy-50 active:bg-navy-100 focus-visible:ring-navy-500',
    ghost: 'text-navy-600 hover:text-navy-950 hover:bg-navy-50 active:bg-navy-100 focus-visible:ring-navy-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500',
    success: 'bg-accent-600 text-white hover:bg-accent-700 active:bg-accent-800 focus-visible:ring-accent-500',
  },
  sizes: {
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-4 py-2.5 text-base gap-2',
    lg: 'px-6 py-3 text-lg gap-2',
    xl: 'px-8 py-4 text-xl gap-2.5',
    icon: 'p-2.5',
  },
  widths: {
    auto: '',
    full: 'w-full',
    fit: 'w-fit',
  },
};

export const inputVariants = {
  base: 'w-full px-4 py-2.5 bg-white border border-navy-200 rounded-lg text-navy-950 placeholder-navy-400 transition-all duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500 focus-visible:border-transparent disabled:opacity-50 disabled:cursor-not-allowed',
  states: {
    default: '',
    error: 'border-red-500 focus-visible:ring-red-500',
    success: 'border-accent-500 focus-visible:ring-accent-500',
  },
  sizes: {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-base',
    lg: 'px-4 py-3 text-lg',
  },
};

export const cardVariants = {
  base: 'bg-white border border-navy-200 rounded-xl overflow-hidden transition-shadow duration-normal',
  variants: {
    default: 'hover:shadow-md',
    hover: 'hover:shadow-lg hover:-translate-y-0.5',
    elevated: 'shadow-lg',
    outlined: 'border-2 border-navy-200',
  },
  padding: {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  },
};

export const badgeVariants = {
  base: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  variants: {
    primary: 'bg-navy-100 text-navy-800',
    secondary: 'bg-navy-200 text-navy-700',
    success: 'bg-accent-100 text-accent-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-red-100 text-red-800',
    neutral: 'bg-navy-200 text-navy-600',
    outline: 'border border-navy-300 text-navy-700 bg-transparent',
  },
  sizes: {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
  },
};

// ============================================
// LAYOUT UTILITIES
// ============================================

export const layout = {
  container: 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8',
  containerNarrow: 'mx-auto max-w-3xl px-4 sm:px-6 lg:px-8',
  containerWide: 'mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8',
  section: 'py-16 sm:py-24 lg:py-32',
  sectionSm: 'py-12 sm:py-16 lg:py-20',
  sectionLg: 'py-20 sm:py-28 lg:py-40',
  grid: {
    base: 'grid gap-6',
    cols1: 'grid-cols-1',
    cols2: 'md:grid-cols-2',
    cols3: 'md:grid-cols-2 lg:grid-cols-3',
    cols4: 'md:grid-cols-2 lg:grid-cols-4',
    cols5: 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    cols6: 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  },
  flex: {
    center: 'flex items-center justify-center',
    between: 'flex items-center justify-between',
    start: 'flex items-center justify-start',
    end: 'flex items-center justify-end',
    col: 'flex flex-col',
    colCenter: 'flex flex-col items-center justify-center',
    colBetween: 'flex flex-col items-center justify-between',
  },
};

// ============================================
// TYPOGRAPHY UTILITIES
// ============================================

export const typography = {
  headings: {
    displayXl: 'text-5xl lg:text-6xl font-bold tracking-tight',
    displayLg: 'text-4xl lg:text-5xl font-bold tracking-tight',
    displayMd: 'text-3xl lg:text-4xl font-bold tracking-tight',
    displaySm: 'text-2xl lg:text-3xl font-bold tracking-tight',
    h1: 'text-3xl lg:text-4xl font-semibold tracking-tight',
    h2: 'text-2xl lg:text-3xl font-semibold tracking-tight',
    h3: 'text-xl lg:text-2xl font-semibold tracking-tight',
    h4: 'text-lg lg:text-xl font-semibold tracking-tight',
    h5: 'text-base lg:text-lg font-semibold tracking-tight',
    h6: 'text-sm lg:text-base font-semibold tracking-tight',
  },
  body: {
    lg: 'text-lg leading-relaxed',
    base: 'text-base leading-relaxed',
    sm: 'text-sm leading-normal',
    xs: 'text-xs leading-normal',
  },
  weights: {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  },
  colors: {
    primary: 'text-navy-950',
    secondary: 'text-navy-600',
    muted: 'text-navy-400',
    inverse: 'text-white',
    accent: 'text-accent-600',
    success: 'text-accent-600',
    warning: 'text-amber-600',
    danger: 'text-red-600',
  },
};

// ============================================
// ANIMATION UTILITIES
// ============================================

export const animations = {
  fadeIn: 'animate-[fadeIn_0.3s_ease-out]',
  slideUp: 'animate-[slideUp_0.4s_ease-out]',
  slideDown: 'animate-[slideDown_0.4s_ease-out]',
  slideLeft: 'animate-[slideLeft_0.4s_ease-out]',
  slideRight: 'animate-[slideRight_0.4s_ease-out]',
  scaleIn: 'animate-[scaleIn_0.2s_ease-out]',
  spin: 'animate-spin',
  pulse: 'animate-pulse',
  bounce: 'animate-bounce',
};

export const keyframes = `
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes slideLeft {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes slideRight {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
`;

// ============================================
// RESPONSIVE UTILITIES
// ============================================

export const responsive = {
  hide: {
    mobile: 'hidden sm:block',
    tablet: 'hidden md:block',
    desktop: 'hidden lg:block',
    wide: 'hidden xl:block',
  },
  show: {
    mobile: 'block sm:hidden',
    tablet: 'block md:hidden',
    desktop: 'block lg:hidden',
    wide: 'block xl:hidden',
  },
  textAlign: {
    mobileCenter: 'text-center sm:text-left',
    mobileLeft: 'text-left sm:text-center',
    tabletCenter: 'text-center md:text-left',
  },
  direction: {
    mobileCol: 'flex-col sm:flex-row',
    tabletCol: 'flex-col md:flex-row',
  },
};

// ============================================
// ACCESSIBILITY UTILITIES
// ============================================

export const a11y = {
  srOnly: 'sr-only',
  notSrOnly: 'not-sr-only',
  focusVisible: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500 focus-visible:ring-offset-2',
  skipLink: 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-navy-950 focus:text-white focus:rounded-lg',
  liveRegion: 'aria-live="polite"',
  alertRegion: 'aria-live="assertive"',
};

// ============================================
// EXPORTS
// ============================================

export const designSystem = {
  cn,
  tokens,
  buttonVariants,
  inputVariants,
  cardVariants,
  badgeVariants,
  layout,
  typography,
  animations,
  keyframes,
  responsive,
  a11y,
  formatCurrency,
  formatDate,
  formatDateTime,
  truncate,
  slugify,
  generateId,
  debounce,
  throttle,
};

export default designSystem;
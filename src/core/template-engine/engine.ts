/**
 * Work2Job - Template Engine
 * Motor de plantillas base para el creador de sitios web
 */

import type {
  Template,
  Block,
  Page,
  Site,
  GlobalStyles,
  BlockType,
  TemplateBlock,
  BlockStyle,
  ColorPalette,
  TypographyScale,
  SpacingScale,
  BorderRadiusScale,
  ShadowScale,
  BreakpointScale,
} from '@/types';

// ============================================
// DEFAULT DESIGN SYSTEM
// ============================================

export const DEFAULT_GLOBAL_STYLES: GlobalStyles = {
  colors: {
    primary: {
      50: '#f0f4f9', 100: '#dce4ef', 200: '#bccadf', 300: '#8fa8ca',
      400: '#6583b0', 500: '#446196', 600: '#344d7a', 700: '#2c3e63',
      800: '#263352', 900: '#222d45', 950: '#0A2540',
    },
    secondary: {
      50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1',
      400: '#94a3b8', 500: '#64748b', 600: '#475569', 700: '#334155',
      800: '#1e293b', 900: '#0f172a', 950: '#020617',
    },
    accent: {
      50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac',
      400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d',
      800: '#166534', 900: '#14532d', 950: '#052e16',
    },
    neutral: {
      50: '#fafafa', 100: '#f5f5f5', 200: '#e5e5e5', 300: '#d4d4d4',
      400: '#a3a3a3', 500: '#737373', 600: '#525252', 700: '#404040',
      800: '#262626', 900: '#171717', 950: '#0a0a0a',
    },
    success: {
      50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac',
      400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d',
      800: '#166534', 900: '#14532d', 950: '#052e16',
    },
    warning: {
      50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d',
      400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309',
      800: '#92400e', 900: '#78350f', 950: '#451a03',
    },
    danger: {
      50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5',
      400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c',
      800: '#991b1b', 900: '#7f1d1d', 950: '#450a0a',
    },
  },
  typography: {
    fontFamilies: {
      sans: 'Inter, system-ui, sans-serif',
      heading: 'Inter, system-ui, sans-serif',
      mono: 'JetBrains Mono, monospace',
    },
    fontSizes: {
      'display-xl': '4.5rem',
      'display-lg': '3.75rem',
      'display-md': '3rem',
      'display-sm': '2.25rem',
      'heading-xl': '1.875rem',
      'heading-lg': '1.5rem',
      'heading-md': '1.25rem',
      'heading-sm': '1.125rem',
      'body-lg': '1.125rem',
      'body': '1rem',
      'body-sm': '0.875rem',
      'caption': '0.75rem',
    },
    fontWeights: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeights: {
      tight: '1.1',
      snug: '1.25',
      normal: '1.5',
      relaxed: '1.625',
      loose: '2',
    },
  },
  spacing: {
    space: {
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
  },
  borderRadius: {
    radii: {
      none: '0',
      sm: '0.25rem',
      md: '0.375rem',
      lg: '0.5rem',
      xl: '0.75rem',
      '2xl': '1rem',
      '3xl': '1.5rem',
      full: '9999px',
    },
  },
  shadows: {
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
      inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    },
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
};

// ============================================
// BLOCK REGISTRY
// ============================================

export interface BlockDefinition {
  type: BlockType;
  name: string;
  category: string;
  description: string;
  icon: string;
  defaultProps: Record<string, unknown>;
  defaultStyle: BlockStyle;
  editable: boolean;
  required: boolean;
  schema: BlockSchema;
  previewImage?: string;
  tags: string[];
}

export interface BlockSchema {
  props: PropSchema[];
  style: StyleSchema;
}

export interface PropSchema {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'color' | 'image' | 'richtext' | 'select';
  label: string;
  description?: string;
  required: boolean;
  defaultValue?: unknown;
  validation?: string; // Zod schema
  options?: { value: string; label: string }[]; // Para select
  dependsOn?: { field: string; value: unknown }[]; // Condicional
}

export interface StyleSchema {
  background: boolean;
  spacing: boolean;
  typography: boolean;
  border: boolean;
  effects: boolean;
  responsive: boolean;
  customCss: boolean;
}

// ============================================
// BASE BLOCK DEFINITIONS
// ============================================

export const BASE_BLOCK_DEFINITIONS: BlockDefinition[] = [
  {
    type: 'hero',
    name: 'Hero',
    category: 'Header',
    description: 'Sección principal con título, subtítulo y CTA',
    icon: 'layout-template',
    defaultProps: {
      title: 'Bienvenido a Work2Job',
      subtitle: 'Trabajando juntos para impulsar tu negocio',
      ctaText: 'Comenzar',
      ctaLink: '#contacto',
      secondaryCtaText: 'Ver demo',
      secondaryCtaLink: '#demo',
      image: '',
      imagePosition: 'right',
      alignment: 'center',
    },
    defaultStyle: {
      background: { type: 'color', value: 'transparent' },
      spacing: { padding: { top: '6rem', right: '2rem', bottom: '6rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' } },
      typography: { textAlign: 'center', color: '#0A2540' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: true,
    schema: {
      props: [
        { name: 'title', type: 'string', label: 'Título principal', required: true },
        { name: 'subtitle', type: 'string', label: 'Subtítulo', required: false },
        { name: 'ctaText', type: 'string', label: 'Texto CTA principal', required: false },
        { name: 'ctaLink', type: 'string', label: 'Enlace CTA principal', required: false },
        { name: 'secondaryCtaText', type: 'string', label: 'Texto CTA secundario', required: false },
        { name: 'secondaryCtaLink', type: 'string', label: 'Enlace CTA secundario', required: false },
        { name: 'image', type: 'image', label: 'Imagen de fondo', required: false },
        { name: 'imagePosition', type: 'select', label: 'Posición imagen', required: false, options: [
          { value: 'left', label: 'Izquierda' },
          { value: 'right', label: 'Derecha' },
          { value: 'center', label: 'Centro' },
          { value: 'background', label: 'Fondo' },
        ]},
        { name: 'alignment', type: 'select', label: 'Alineación', required: false, options: [
          { value: 'left', label: 'Izquierda' },
          { value: 'center', label: 'Centro' },
          { value: 'right', label: 'Derecha' },
        ]},
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['header', 'landing', 'cta'],
  },
  {
    type: 'features',
    name: 'Características',
    category: 'Content',
    description: 'Grid de características con iconos',
    icon: 'grid',
    defaultProps: {
      title: 'Nuestras características',
      subtitle: 'Todo lo que necesitas para crecer',
      items: [
        { icon: 'check-circle', title: 'Fácil de usar', description: 'Interfaz intuitiva y amigable' },
        { icon: 'shield', title: 'Seguro', description: 'Tus datos protegidos siempre' },
        { icon: 'zap', title: 'Rápido', description: 'Rendimiento optimizado' },
      ],
      columns: 3,
      showIcons: true,
    },
    defaultStyle: {
      background: { type: 'color', value: '#f8fafc' },
      spacing: { padding: { top: '4rem', right: '2rem', bottom: '4rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' }, gap: '2rem' },
      typography: { textAlign: 'center', color: '#0A2540' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'title', type: 'string', label: 'Título', required: false },
        { name: 'subtitle', type: 'string', label: 'Subtítulo', required: false },
        { name: 'items', type: 'array', label: 'Características', required: true },
        { name: 'columns', type: 'select', label: 'Columnas', required: false, options: [
          { value: '2', label: '2' },
          { value: '3', label: '3' },
          { value: '4', label: '4' },
        ]},
        { name: 'showIcons', type: 'boolean', label: 'Mostrar iconos', required: false },
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['features', 'benefits', 'grid'],
  },
  {
    type: 'services',
    name: 'Servicios',
    category: 'Content',
    description: 'Lista de servicios con precios',
    icon: 'briefcase',
    defaultProps: {
      title: 'Nuestros servicios',
      subtitle: 'Soluciones adaptadas a tu negocio',
      services: [
        { name: 'Plan Básico', price: '$29/mes', features: ['Hasta 100 usuarios', 'Soporte email', 'Analytics básico'] },
        { name: 'Plan Pro', price: '$79/mes', features: ['Usuarios ilimitados', 'Soporte 24/7', 'Analytics avanzado', 'API acceso'] },
        { name: 'Enterprise', price: 'Personalizado', features: ['Todo en Pro', 'Soporte dedicado', 'SLA garantizado', 'On-premise'] },
      ],
      layout: 'cards',
    },
    defaultStyle: {
      background: { type: 'color', value: 'transparent' },
      spacing: { padding: { top: '4rem', right: '2rem', bottom: '4rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' }, gap: '1.5rem' },
      typography: { textAlign: 'center', color: '#0A2540' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'title', type: 'string', label: 'Título', required: false },
        { name: 'subtitle', type: 'string', label: 'Subtítulo', required: false },
        { name: 'services', type: 'array', label: 'Servicios', required: true },
        { name: 'layout', type: 'select', label: 'Layout', required: false, options: [
          { value: 'cards', label: 'Tarjetas' },
          { value: 'table', label: 'Tabla' },
          { value: 'list', label: 'Lista' },
        ]},
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['services', 'pricing', 'offerings'],
  },
  {
    type: 'testimonials',
    name: 'Testimonios',
    category: 'Social Proof',
    description: 'Carousel de testimonios de clientes',
    icon: 'message-square',
    defaultProps: {
      title: 'Lo que dicen nuestros clientes',
      items: [
        { quote: 'Excelente plataforma, nos ayudó a crecer 300%', author: 'María González', role: 'CEO', company: 'TechStart', avatar: '' },
        { quote: 'La mejor inversión para nuestro negocio', author: 'Carlos Ruiz', role: 'Fundador', company: 'InnovateLab', avatar: '' },
      ],
      autoplay: true,
      showDots: true,
    },
    defaultStyle: {
      background: { type: 'color', value: '#0A2540' },
      spacing: { padding: { top: '4rem', right: '2rem', bottom: '4rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' } },
      typography: { textAlign: 'center', color: '#ffffff' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'title', type: 'string', label: 'Título', required: false },
        { name: 'items', type: 'array', label: 'Testimonios', required: true },
        { name: 'autoplay', type: 'boolean', label: 'Auto-play', required: false },
        { name: 'showDots', type: 'boolean', label: 'Mostrar puntos', required: false },
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['testimonials', 'reviews', 'social-proof'],
  },
  {
    type: 'pricing',
    name: 'Precios',
    category: 'Conversion',
    description: 'Tablas de precios comparativas',
    icon: 'tag',
    defaultProps: {
      title: 'Planes y precios',
      subtitle: 'Elige el plan perfecto para ti',
      plans: [
        { name: 'Starter', price: 0, period: 'mes', features: ['1 sitio web', 'SSL gratis', 'Soporte básico'], cta: 'Empezar gratis', popular: false },
        { name: 'Professional', price: 49, period: 'mes', features: ['5 sitios web', 'SSL gratis', 'Soporte prioritario', 'Analytics'], cta: 'Comenzar', popular: true },
        { name: 'Enterprise', price: 199, period: 'mes', features: ['Sitios ilimitados', 'SSL wildcard', 'Soporte 24/7', 'API completa', 'SLA 99.9%'], cta: 'Contactar ventas', popular: false },
      ],
      currency: 'USD',
    },
    defaultStyle: {
      background: { type: 'color', value: '#f8fafc' },
      spacing: { padding: { top: '4rem', right: '2rem', bottom: '4rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' }, gap: '1.5rem' },
      typography: { textAlign: 'center', color: '#0A2540' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'title', type: 'string', label: 'Título', required: false },
        { name: 'subtitle', type: 'string', label: 'Subtítulo', required: false },
        { name: 'plans', type: 'array', label: 'Planes', required: true },
        { name: 'currency', type: 'string', label: 'Moneda', required: false },
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['pricing', 'plans', 'conversion'],
  },
  {
    type: 'contact_form',
    name: 'Formulario de contacto',
    category: 'Conversion',
    description: 'Formulario para captar leads',
    icon: 'mail',
    defaultProps: {
      title: 'Contáctanos',
      subtitle: 'Estamos aquí para ayudarte',
      fields: [
        { name: 'name', label: 'Nombre', type: 'text', required: true, placeholder: 'Tu nombre' },
        { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'tu@email.com' },
        { name: 'phone', label: 'Teléfono', type: 'tel', required: false, placeholder: '+52 55 1234 5678' },
        { name: 'message', label: 'Mensaje', type: 'textarea', required: true, placeholder: 'Cuéntanos qué necesitas...' },
      ],
      submitText: 'Enviar mensaje',
      successMessage: '¡Gracias! Te contactaremos pronto.',
      redirectUrl: '',
    },
    defaultStyle: {
      background: { type: 'color', value: 'transparent' },
      spacing: { padding: { top: '4rem', right: '2rem', bottom: '4rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' } },
      typography: { textAlign: 'center', color: '#0A2540' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'title', type: 'string', label: 'Título', required: false },
        { name: 'subtitle', type: 'string', label: 'Subtítulo', required: false },
        { name: 'fields', type: 'array', label: 'Campos', required: true },
        { name: 'submitText', type: 'string', label: 'Texto botón', required: false },
        { name: 'successMessage', type: 'string', label: 'Mensaje éxito', required: false },
        { name: 'redirectUrl', type: 'string', label: 'URL redirección', required: false },
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['contact', 'form', 'lead-generation'],
  },
  {
    type: 'footer',
    name: 'Footer',
    category: 'Layout',
    description: 'Pie de página con links y copyright',
    icon: 'layout-template',
    defaultProps: {
      logo: '',
      companyName: 'Work2Job',
      description: 'Trabajando juntos para tu éxito',
      columns: [
        { title: 'Producto', links: [{ label: 'Características', url: '#features' }, { label: 'Precios', url: '#pricing' }, { label: 'Plantillas', url: '#templates' }] },
        { title: 'Empresa', links: [{ label: 'Sobre nosotros', url: '#about' }, { label: 'Blog', url: '#blog' }, { label: 'Carreras', url: '#careers' }] },
        { title: 'Legal', links: [{ label: 'Privacidad', url: '/privacy' }, { label: 'Términos', url: '/terms' }, { label: 'Cookies', url: '/cookies' }] },
        { title: 'Contacto', links: [{ label: 'Email', url: 'mailto:hola@work2job.com' }, { label: 'Teléfono', url: 'tel:+525512345678' }] },
      ],
      socialLinks: [],
      copyright: '© 2024 Work2Job. Todos los derechos reservados.',
    },
    defaultStyle: {
      background: { type: 'color', value: '#0A2540' },
      spacing: { padding: { top: '3rem', right: '2rem', bottom: '2rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' }, gap: '2rem' },
      typography: { textAlign: 'left', color: '#ffffff' },
      border: { width: '1px', style: 'solid', color: 'rgba(255,255,255,0.1)', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: true,
    schema: {
      props: [
        { name: 'logo', type: 'image', label: 'Logo', required: false },
        { name: 'companyName', type: 'string', label: 'Nombre empresa', required: false },
        { name: 'description', type: 'string', label: 'Descripción', required: false },
        { name: 'columns', type: 'array', label: 'Columnas', required: true },
        { name: 'socialLinks', type: 'array', label: 'Redes sociales', required: false },
        { name: 'copyright', type: 'string', label: 'Copyright', required: false },
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['footer', 'layout', 'navigation'],
  },
  {
    type: 'rich_text',
    name: 'Texto enriquecido',
    category: 'Content',
    description: 'Editor de texto con formato',
    icon: 'type',
    defaultProps: {
      content: '<p>Escribe tu contenido aquí...</p>',
    },
    defaultStyle: {
      background: { type: 'color', value: 'transparent' },
      spacing: { padding: { top: '2rem', right: '2rem', bottom: '2rem', left: '2rem' }, margin: { top: '0', right: '0', bottom: '0', left: '0' } },
      typography: { textAlign: 'left', color: '#0A2540' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'content', type: 'richtext', label: 'Contenido', required: true },
      ],
      style: { background: true, spacing: true, typography: true, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['text', 'content', 'wysiwyg'],
  },
  {
    type: 'container',
    name: 'Contenedor',
    category: 'Layout',
    description: 'Contenedor para agrupar bloques',
    icon: 'box',
    defaultProps: {
      children: [],
      maxWidth: '1200px',
    },
    defaultStyle: {
      background: { type: 'color', value: 'transparent' },
      spacing: { padding: { top: '0', right: '0', bottom: '0', left: '0' }, margin: { top: '0', right: '0', bottom: '0', left: '0' }, gap: '1.5rem' },
      typography: { textAlign: 'left' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'children', type: 'array', label: 'Bloques hijos', required: false },
        { name: 'maxWidth', type: 'string', label: 'Ancho máximo', required: false },
      ],
      style: { background: true, spacing: true, typography: false, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['container', 'layout', 'wrapper'],
  },
  {
    type: 'grid',
    name: 'Grid',
    category: 'Layout',
    description: 'Sistema de grid responsivo',
    icon: 'grid',
    defaultProps: {
      columns: 3,
      gap: '1.5rem',
      children: [],
      responsive: {
        mobile: 1,
        tablet: 2,
        desktop: 3,
      },
    },
    defaultStyle: {
      background: { type: 'color', value: 'transparent' },
      spacing: { padding: { top: '0', right: '0', bottom: '0', left: '0' }, margin: { top: '0', right: '0', bottom: '0', left: '0' } },
      typography: { textAlign: 'left' },
      border: { width: '0', style: 'none', color: 'transparent', radius: '0' },
      effects: { shadow: 'none' },
    },
    editable: true,
    required: false,
    schema: {
      props: [
        { name: 'columns', type: 'number', label: 'Columnas (desktop)', required: false },
        { name: 'gap', type: 'string', label: 'Espaciado', required: false },
        { name: 'children', type: 'array', label: 'Bloques hijos', required: false },
        { name: 'responsive', type: 'object', label: 'Responsive', required: false },
      ],
      style: { background: true, spacing: true, typography: false, border: true, effects: true, responsive: true, customCss: true },
    },
    tags: ['grid', 'layout', 'responsive'],
  },
];

// ============================================
// TEMPLATE ENGINE CLASS
// ============================================

export class TemplateEngine {
  private blocks: Map<BlockType, BlockDefinition> = new Map();
  private templates: Map<string, Template> = new Map();

  constructor() {
    this.registerBaseBlocks();
  }

  private registerBaseBlocks() {
    BASE_BLOCK_DEFINITIONS.forEach(block => {
      this.blocks.set(block.type, block);
    });
  }

  // ============================================
  // BLOCK MANAGEMENT
  // ============================================

  registerBlock(definition: BlockDefinition) {
    this.blocks.set(definition.type, definition);
  }

  getBlock(type: BlockType): BlockDefinition | undefined {
    return this.blocks.get(type);
  }

  getAllBlocks(): BlockDefinition[] {
    return Array.from(this.blocks.values());
  }

  getBlocksByCategory(category: string): BlockDefinition[] {
    return this.getAllBlocks().filter(b => b.category === category);
  }

  getCategories(): string[] {
    return [...new Set(this.getAllBlocks().map(b => b.category))];
  }

  // ============================================
  // TEMPLATE MANAGEMENT
  // ============================================

  registerTemplate(template: Template) {
    this.templates.set(template.id, template);
  }

  getTemplate(id: string): Template | undefined {
    return this.templates.get(id);
  }

  getAllTemplates(): Template[] {
    return Array.from(this.templates.values());
  }

  getTemplatesByGiro(giro: string): Template[] {
    return this.getAllTemplates().filter(t => t.giro === giro);
  }

  // ============================================
  // SITE GENERATION
  // ============================================

  createSiteFromTemplate(templateId: string, tenantId: string, overrides: Partial<Site> = {}): Site {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const now = new Date();
    const site: Site = {
      id: `site_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      tenantId,
      templateId,
      name: overrides.name ?? `${template.name} - ${new Date().toLocaleDateString()}`,
      status: 'draft',
      pages: template.blocks
        .filter(b => b.required)
        .map((block, index) => this.createPageFromBlock(block, index)),
      globalStyles: { ...DEFAULT_GLOBAL_STYLES, ...template.globalStyles, ...overrides.globalStyles },
      seo: { ...(overrides.seo ?? {}) } as any,
      analytics: overrides.analytics ?? { googleAnalytics: '', googleTagManager: '', facebookPixel: '', customScripts: [] },
      publishing: overrides.publishing ?? { sslEnabled: true, cdnEnabled: true, cacheControl: 'public, max-age=3600' },
      version: 1,
      createdAt: now as any,
      updatedAt: now as any,
      createdBy: overrides.createdBy ?? '',
      ...overrides,
    };

    return site;
  }

  private createPageFromBlock(templateBlock: TemplateBlock, index: number): Page {
    const block: Block = {
      id: `block_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
      type: templateBlock.type,
      name: templateBlock.name,
      props: { ...templateBlock.defaultProps },
      style: { ...templateBlock.defaultStyle },
      sortOrder: index,
    };

    return {
      id: `page_${Date.now()}_${index}`,
      siteId: '', // Se llena al crear el sitio
      name: templateBlock.name,
      slug: templateBlock.name.toLowerCase().replace(/\s+/g, '-'),
      title: templateBlock.name,
      description: '',
      blocks: [block],
      seo: { title: templateBlock.name, description: '', keywords: [] },
      isHome: index === 0,
      isPublished: false,
      sortOrder: index,
      createdAt: new Date() as any,
      updatedAt: new Date() as any,
    };
  }

  // ============================================
  // BLOCK OPERATIONS
  // ============================================

  createBlock(type: BlockType, overrides: Partial<Block> = {}): Block {
    const definition = this.getBlock(type);
    if (!definition) {
      throw new Error(`Block type ${type} not registered`);
    }

    return {
      id: `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      name: definition.name,
      props: { ...definition.defaultProps, ...overrides.props },
      style: { ...definition.defaultStyle, ...overrides.style },
      conditions: overrides.conditions,
      animations: overrides.animations,
      children: overrides.children,
      sortOrder: overrides.sortOrder ?? 0,
    };
  }

  validateBlock(block: Block): { valid: boolean; errors: string[] } {
    const definition = this.getBlock(block.type);
    if (!definition) {
      return { valid: false, errors: [`Block type ${block.type} not registered`] };
    }

    const errors: string[] = [];

    // Validar props requeridas
    definition.schema.props.forEach(prop => {
      if (prop.required && (block.props[prop.name] === undefined || block.props[prop.name] === '')) {
        errors.push(`Required prop "${prop.name}" is missing`);
      }
    });

    return { valid: errors.length === 0, errors };
  }

  // ============================================
  // STYLE OPERATIONS
  // ============================================

  mergeStyles(base: GlobalStyles, override: Partial<GlobalStyles>): GlobalStyles {
    return {
      colors: { ...base.colors, ...override.colors },
      typography: { ...base.typography, ...override.typography },
      spacing: { ...base.spacing, ...override.spacing },
      borderRadius: { ...base.borderRadius, ...override.borderRadius },
      shadows: { ...base.shadows, ...override.shadows },
      breakpoints: { ...base.breakpoints, ...override.breakpoints },
    };
  }

  generateCSSVariables(styles: GlobalStyles): string {
    let css = ':root {\n';

    // Colors
    Object.entries(styles.colors).forEach(([category, scale]) => {
      Object.entries(scale).forEach(([shade, value]) => {
        css += `  --color-${category}-${shade}: ${value};\n`;
      });
    });

    // Typography
    Object.entries(styles.typography.fontFamilies).forEach(([key, value]) => {
      css += `  --font-${key}: ${value};\n`;
    });

    Object.entries(styles.typography.fontSizes).forEach(([key, value]) => {
      css += `  --font-size-${key}: ${value};\n`;
    });

    // Spacing
    Object.entries(styles.spacing.space).forEach(([key, value]) => {
      css += `  --space-${key}: ${value};\n`;
    });

    // Border Radius
    Object.entries(styles.borderRadius.radii).forEach(([key, value]) => {
      css += `  --radius-${key}: ${value};\n`;
    });

    // Shadows
    Object.entries(styles.shadows.shadows).forEach(([key, value]) => {
      css += `  --shadow-${key}: ${value};\n`;
    });

    // Breakpoints
    Object.entries(styles.breakpoints).forEach(([key, value]) => {
      css += `  --breakpoint-${key}: ${value};\n`;
    });

    css += '}\n';
    return css;
  }

  // ============================================
  // EXPORT / IMPORT
  // ============================================

  exportTemplate(template: Template): string {
    return JSON.stringify(template, null, 2);
  }

  importTemplate(json: string): Template {
    const template = JSON.parse(json) as Template;
    // Validar estructura
    this.validateTemplate(template);
    return template;
  }

  validateTemplate(template: Template): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!template.id) errors.push('Template must have an id');
    if (!template.giro) errors.push('Template must have a giro');
    if (!template.name) errors.push('Template must have a name');
    if (!template.blocks || template.blocks.length === 0) errors.push('Template must have at least one block');
    if (!template.globalStyles) errors.push('Template must have globalStyles');

    template.blocks.forEach((block, index) => {
      const blockErrors = this.validateBlock({
        id: block.id,
        type: block.type,
        name: block.name,
        props: block.defaultProps,
        style: block.defaultStyle,
        sortOrder: index,
      } as Block);
      errors.push(...blockErrors.errors.map(e => `Block ${index} (${block.type}): ${e}`));
    });

    return { valid: errors.length === 0, errors };
  }
}

// ============================================
// SINGLETON INSTANCE
// ============================================

let templateEngineInstance: TemplateEngine | null = null;

export function getTemplateEngine(): TemplateEngine {
  if (!templateEngineInstance) {
    templateEngineInstance = new TemplateEngine();
  }
  return templateEngineInstance;
}

export const templateEngine = getTemplateEngine();

export default templateEngine;
# Work2Job - Arquitectura Multi-Tenant SaaS

> **Lema:** "Trabajando juntos"  
> **Color principal:** Azul marino (#0A2540)  
> **Estilo:** Minimalista, limpio, alta legibilidad, solo tema claro

---

## 🏗️ Visión General

Work2Job es una plataforma multi-tenant que vende **sitios web integrados con software SaaS especializado por giro de negocio**. Cada cliente (negocio) recibe su sitio web + el software operativo que necesita para su industria (restaurantes, gimnasios, clínicas, salones, etc.).

### Principio Arquitectónico: **Aislamiento Modular Estricto**

```
┌─────────────────────────────────────────────────────────────┐
│                      WORK2JOB PLATFORM                        │
├─────────────────────────────────────────────────────────────┤
│  core/                    │  modules/saas/                   │
│  ├── auth/                │  ├── restaurante/                │
│  ├── context/             │  ├── gimnasio/                   │
│  ├── guards/              │  ├── clinica/                    │
│  ├── template-engine/     │  ├── salon_belleza/              │
│  ├── design-system/       │  ├── hotel/                      │
│  └── utils/               │  └── ... (aislados entre sí)     │
├─────────────────────────────────────────────────────────────┤
│  firebase/                                                         │
│  ├── config/            │  ├── collections/                  │
│  ├── rules/             │  ├── functions/                    │
│  └── hooks/             │  └── indexes/                      │
└─────────────────────────────────────────────────────────────┘
```

**Regla de oro:** Cambios en un módulo SaaS **nunca** rompen otros módulos, paneles o sitios ya desplegados.

---

## 📁 Estructura de Carpetas

```
work2job/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (landing)/                # Páginas públicas (SSR)
│   │   │   ├── page.tsx              # Landing principal
│   │   │   └── layout.tsx
│   │   ├── (app)/                    # Área autenticada
│   │   │   ├── layout.tsx            # Layout con sidebar
│   │   │   ├── dashboard/            # Dashboard negocio
│   │   │   ├── website-builder/      # Editor visual
│   │   │   ├── business-panel/       # Panel operativo por giro
│   │   │   ├── customers/            # Portal clientes
│   │   │   └── settings/
│   │   ├── (super-admin)/            # Panel Super Admin
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Dashboard global
│   │   │   ├── tenants/              # Gestión negocios
│   │   │   ├── sites/                # Gestión sitios
│   │   │   ├── templates/            # Gestión plantillas
│   │   │   ├── modules/              # Registry módulos SaaS
│   │   │   ├── deliveries/           # Proceso herencia sitio+SaaS
│   │   │   └── analytics/
│   │   ├── (auth)/                   # Autenticación
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── layout.tsx
│   │   ├── providers.tsx             # React Query + MultiTenant
│   │   └── layout.tsx                # Root layout
│   │
│   ├── core/                         # NÚCLEO COMPARTIDO (inmutable para módulos)
│   │   ├── auth/
│   │   │   └── firebase-auth.ts      # Auth helpers, tokens, roles
│   │   ├── context/
│   │   │   └── multi-tenant-context.tsx  # Context React multi-tenant
│   │   ├── guards/
│   │   │   └── route-guards.tsx      # Route guards por rol/permiso
│   │   ├── template-engine/
│   │   │   └── engine.ts             # Motor plantillas base
│   │   ├── design-system/
│   │   │   └── index.ts              # Tokens, variantes, utilidades
│   │   └── utils/
│   │       └── index.ts              # Helpers compartidos
│   │
│   ├── modules/                      # MÓDULOS SAAS POR GIRO (aislados)
│   │   ├── saas/
│   │   │   ├── plantilla-base/       # Clase base + registry
│   │   │   │   └── index.ts
│   │   │   ├── restaurante/          # Módulo restaurante completo
│   │   │   │   └── index.ts          # Types, services, hooks, components
│   │   │   ├── gimnasio/             # (estructura idéntica)
│   │   │   ├── clinica/
│   │   │   ├── salon_belleza/
│   │   │   ├── hotel/
│   │   │   ├── inmobiliaria/
│   │   │   └── ...                   # Cada giro = módulo independiente
│   │
│   ├── firebase/                     # CONFIGURACIÓN FIREBASE
│   │   ├── config/
│   │   │   ├── firebase.ts           # Client SDK init
│   │   │   └── firebase-admin.ts     # Admin SDK init (server only)
│   │   ├── collections/
│   │   │   └── schema.ts             # Tipos Firestore + índices
│   │   ├── rules/
│   │   │   ├── firestore.rules       # Reglas seguridad
│   │   │   └── storage.rules
│   │   ├── functions/
│   │   │   └── index.ts              # Cloud Functions
│   │   └── hooks/
│   │       └── index.ts              # Hooks React Query + Firebase
│   │
│   ├── components/                   # COMPONENTES UI COMPARTIDOS
│   │   ├── ui/                       # Button, Input, Card, Badge, etc.
│   │   ├── layout/                   # Header, Sidebar, Footer
│   │   ├── forms/                    # Form wrappers con Zod
│   │   └── template-blocks/          # Bloques para Website Builder
│   │
│   ├── lib/                          # Utilidades puras
│   ├── types/                        # Tipos TypeScript globales
│   │   └── index.ts                  # Todos los tipos del sistema
│   └── styles/
│       └── globals.css               # Tailwind + CSS custom properties
│
├── public/                           # Assets estáticos
├── functions/                        # Cloud Functions source (TypeScript)
│   ├── src/
│   │   ├── index.ts                  # Entry point
│   │   ├── tenants/
│   │   ├── sites/
│   │   ├── deliveries/
│   │   ├── modules/
│   │   ├── webhooks/
│   │   └── scheduled/
│   ├── package.json
│   └── tsconfig.json
│
├── firebase.json                     # Config Firebase CLI
├── firestore.rules                   # Reglas Firestore (root)
├── firestore.indexes.json            # Índices compuestos
├── storage.rules                     # Reglas Storage (root)
├── .env.example                      # Variables entorno ejemplo
├── tailwind.config.ts                # Config Tailwind (navy theme)
├── tsconfig.json                     # Config TypeScript
├── next.config.js                    # Config Next.js
└── package.json
```

---

## 🔥 Firebase Architecture

### Colecciones Principales (Root)

| Colección | Descripción | Acceso |
|-----------|-------------|--------|
| `tenants` | Negocios/clientes | Owner + SuperAdmin |
| `users` | Perfiles globales | Usuario + SuperAdmin |
| `sites` | Sitios web | Tenant + SuperAdmin |
| `templates` | Plantillas oficiales | Lectura: todos, Escritura: SuperAdmin |
| `giroDefinitions` | Definiciones de giros | Lectura: todos, Escritura: SuperAdmin |
| `moduleRegistry` | Registry módulos SaaS | Lectura: todos, Escritura: SuperAdmin |
| `deliveries` | Procesos herencia sitio+SaaS | SuperAdmin + partes involucradas |
| `activityLog` | Log actividad global | SuperAdmin + usuario/tenant |
| `systemSettings` | Config global (singleton) | SuperAdmin |
| `media` | Assets globales | Autenticados |
| `webhooks` | Webhooks por tenant | Tenant + SuperAdmin |
| `auditLogs` | Auditoría inmutable | Solo SuperAdmin |

### Subcolecciones por Tenant (`tenants/{tenantId}/`)

```
tenants/{tenantId}/
├── sites/              # Sitios del negocio
├── users/              # Staff del negocio
├── modules/            # Módulos SaaS instalados
├── customers/          # Portal clientes finales
├── staff/              # Personal operativo
├── menuCategories/     # (Restaurante) Categorías menú
├── menuItems/          # (Restaurante) Items menú
├── tables/             # (Restaurante) Mesas
├── reservations/       # (Restaurante) Reservas
├── orders/             # (Restaurante) Pedidos
├── inventory/          # (Restaurante) Inventario
├── memberships/        # (Gimnasio) Membresías
├── classes/            # (Gimnasio) Clases
├── bookings/           # (Gimnasio) Reservas clases
├── equipment/          # (Gimnasio) Equipos
└── trainers/           # (Gimnasio) Entrenadores
```

### Reglas de Seguridad (Resumen)

```javascript
// Principios clave:
1. SuperAdmin: acceso total
2. BusinessOwner: acceso total a SU tenant
3. BusinessStaff: acceso según permisos en SU tenant
4. Customer: acceso a SU portal en SU tenant
5. Aislamiento: NUNCA un tenant accede a datos de otro
6. Validación: Schemas requeridos en create/update
```

---

## 👥 Roles y Paneles

| Rol | Descripción | Panel | Permisos Clave |
|-----|-------------|-------|----------------|
| **Super Admin** | Administrador global | `/super-admin` | `manage_tenant`, `manage_site`, `manage_module`, `view_all_metrics`, `deliver_site` |
| **Business Owner** | Dueño del negocio | `/dashboard`, `/business-panel` | `manage_tenant`, `manage_site`, `manage_module`, `manage_users`, `view_reports` |
| **Business Staff** | Personal operativo | `/business-panel` | `module:read`, `module:manage_data` (según módulo) |
| **Customer** | Cliente final | `/portal` | `portal:read`, `portal:manage_own` |

### Flujos por Rol

```
SUPER ADMIN
├── Dashboard global (métricas, actividad, entregas)
├── Gestión Negocios (CRUD tenants, planes, estado)
├── Gestión Sitios (CRUD, publicar, clonar)
├── Gestión Plantillas (CRUD, versionar)
├── Registry Módulos SaaS (activar/desactivar por giro)
├── Entregas: Clonar sitio + SaaS → Cliente (ownerId, tenantId, siteId)
└── Analytics globales

BUSINESS OWNER
├── Dashboard negocio (KPIs específicos del giro)
├── Website Builder (editor visual por bloques)
├── Panel Operativo (módulo SaaS de su giro)
├── Gestión Clientes (portal, CRM, fidelización)
├── Reportes (ventas, ocupación, inventario, staff)
└── Configuración (branding, integraciones, equipo)

BUSINESS STAFF
├── Panel Operativo (vista limitada según permisos)
├── Gestión diaria (pedidos, reservas, mesas, clientes)
└── Reportes básicos

CUSTOMER (Portal)
├── Perfil y preferencias
├── Historial pedidos/reservas/compras
├── Fidelización (puntos, referidos)
├── Suscripciones/membresías
└── Notificaciones y soporte
```

---

## 🔄 Flujo Técnico: Herencia Sitio + SaaS (Super Admin → Cliente)

Este es el **flujo crítico** que permite al Super Admin armar un sitio + SaaS completo y entregárselo listo al cliente.

### 1. Preparación (Super Admin)
```
Super Admin
  ├── Crea tenant "plantilla" (status: pending_setup)
  ├── Instala módulos SaaS requeridos
  ├── Configura branding, settings, integraciones
  ├── Crea sitio web desde plantilla base
  ├── Personaliza contenido, bloques, SEO
  ├── Prueba funcionalidad completa
  └── Marca como "listo para entregar"
```

### 2. Inicio de Entrega
```typescript
// Cloud Function: deliverSiteToClient
await deliverSiteToClient({
  siteId: 'site_abc123',
  targetTenantId: 'tenant_cliente_xyz',
  transferConfig: {
    cloneData: true,           // Clonar datos del giro
    cloneUsers: false,         // No clonar staff (se invita nuevo)
    cloneSettings: true,       // Clonar configuración módulos
    assignNewDomain: true,     // Asignar subdominio/dominio
    newDomain: 'cliente.work2job.app',
    preserveIds: [],           // IDs que se mantienen (raro)
    transformData: {}          // Transformaciones opcionales
  }
});
```

### 3. Proceso de Entrega (7 pasos, asíncrono)

| Paso | Acción | Detalle |
|------|--------|---------|
| 1 | **Clonar Sitio** | Copia site + pages + blocks + styles al nuevo tenant |
| 2 | **Clonar Módulos** | Instala mismos módulos SaaS con misma versión/config |
| 3 | **Clonar Datos Giro** | Copia colecciones específicas (menú, mesas, inventario, etc.) |
| 4 | **Clonar/Usuarios** | Opcional: invita staff nuevo o copia usuarios |
| 5 | **Configurar Branding** | Aplica logo, colores, dominio del cliente |
| 6 | **Finalizar Tenant** | Activa tenant, instala módulos base, configura DNS |
| 7 | **Completar** | Notifica a Super Admin y cliente, logs auditoría |

### 4. Resultado
```
Cliente recibe:
✅ Tenant activo (status: active)
✅ Sitio web publicado (status: published)
✅ SaaS configurado y operativo
✅ Datos de ejemplo/catálogo base
✅ Dominio propio + SSL
✅ Acceso owner (business_owner)
✅ Documentación de uso
```

### 5. Rollback (si falla)
- Transacciones atómicas por paso
- Log detallado de errores por paso
- Función `rollbackDelivery(deliveryId)` para revertir
- Notificación automática a Super Admin

---

## 🎨 Design System

### Paleta de Colores (Solo Navy + Accent)
```css
/* Primary - Navy */
--color-navy-950: #0A2540;  /* Principal */
--color-navy-900: #222d45;
--color-navy-800: #263352;
--color-navy-700: #2c3e63;
--color-navy-600: #344d7a;
--color-navy-500: #446196;
--color-navy-100: #dce4ef;
--color-navy-50:  #f0f4f9;

/* Accent - Green */
--color-accent-600: #16a34a;  /* Éxito, CTAs secundarios */
--color-accent-100: #dcfce7;

/* Surface */
--color-surface: #ffffff;
--color-surface-hover: #f8fafc;
--color-surface-border: #e2e8f0;

/* Text */
--color-text-primary: #0A2540;
--color-text-secondary: #344d7a;
--color-text-muted: #64748b;
```

### Tipografía
- **Fuente:** Inter (variable font)
- **Headings:** font-semibold, tracking-tight
- **Body:** font-normal, leading-relaxed (1.6)

### Componentes Base
- `Button`: primary, secondary, outline, ghost, danger, success
- `Input` / `Textarea`: con label, error, helper, icons
- `Card`: default, hover, elevated, outlined
- `Badge`: primary, success, warning, danger, neutral
- `MetricCard`: para dashboards KPIs

---

## 🧱 Módulos SaaS - Estructura Estándar

Cada giro implementa la interfaz `BaseSaasModule`:

```typescript
abstract class BaseSaasModule {
  // Identidad
  abstract getId(): string;           // 'restaurante'
  abstract getGiro(): GiroType;       // 'restaurante'
  abstract getName(): string;
  abstract getVersion(): string;
  
  // UI Routes
  abstract getRoutes(): ModuleRoute[];
  
  // Componentes
  abstract getComponents(): ModuleComponent[];
  
  // Hooks React
  abstract getHooks(): ModuleHook[];
  
  // Servicios (lógica negocio)
  abstract getServices(): ModuleService[];
  
  // Types TypeScript
  abstract getTypes(): ModuleType[];
  
  // Esquema Firestore
  abstract getDataSchema(): CollectionSchema[];
  
  // Config & Permissions
  getConfig(): ModuleConfig;
  getPermissions(): ModulePermission[];
}
```

### Ejemplo: Módulo Restaurante

```
modules/saas/restaurante/
├── index.ts                    # Export principal + types
├── types.ts                    # MenuCategory, MenuItem, Table, Order, etc.
├── components/
│   ├── RestaurantDashboard.tsx
│   ├── MenuManagement.tsx
│   ├── OrdersManagement.tsx
│   ├── TablesManagement.tsx
│   ├── KitchenDisplay.tsx      # KDS (Kitchen Display System)
│   ├── InventoryManagement.tsx
│   └── widgets/                # Para embed en sitio público
│       ├── MenuWidget.tsx
│       ├── ReservationWidget.tsx
│       └── OrderWidget.tsx
├── hooks/
│   ├── useMenu.ts
│   ├── useOrders.ts
│   ├── useTables.ts
│   └── useKitchen.ts           # Real-time con onSnapshot
├── services/
│   ├── MenuService.ts
│   ├── OrderService.ts
│   ├── TableService.ts
│   ├── ReservationService.ts
│   └── ReportsService.ts
└── config/
    └── defaultSettings.ts
```

### Registro de Módulos
```typescript
// En plantilla-base/index.ts
registerModule('restaurante', {
  create: (tenantId, config) => new RestauranteModule(tenantId, config)
});

// Uso en cualquier parte:
const module = createModule('restaurante', tenantId);
```

---

## 🚀 Desarrollo Local

### Prerrequisitos
- Node.js 20+
- Firebase CLI (`npm i -g firebase-tools`)
- Cuenta Firebase project

### Setup Inicial
```bash
# 1. Clonar e instalar
git clone <repo>
cd work2job
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con credenciales Firebase

# 3. Iniciar emuladores Firebase
npm run firebase:emulators

# 4. En otra terminal, iniciar Next.js
npm run dev
```

### URLs Desarrollo
- **App:** http://localhost:3000
- **Emulator UI:** http://localhost:4000
- **Auth Emulator:** http://localhost:9099
- **Firestore Emulator:** http://localhost:8080
- **Functions Emulator:** http://localhost:5001

### Scripts Disponibles
```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "type-check": "tsc --noEmit",
  "firebase:emulators": "firebase emulators:start",
  "firebase:deploy": "firebase deploy",
  "test": "jest",
  "test:watch": "jest --watch"
}
```

---

## 📦 Despliegue

### Firebase Hosting + Functions
```bash
# Build producción
npm run build

# Deploy todo
firebase deploy

# Solo hosting
firebase deploy --only hosting

# Solo functions
firebase deploy --only functions

# Solo rules
firebase deploy --only firestore:rules,storage:rules
```

### Variables de Entorno Producción
```bash
# En Firebase Functions config
firebase functions:config:set \
  stripe.secret_key="sk_live_xxx" \
  sendgrid.api_key="SG.xxx" \
  mercadopago.access_token="APP_USR_xxx"
```

### CI/CD (GitHub Actions)
```yaml
# .github/workflows/deploy.yml
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run type-check && npm run lint
      - run: npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          projectId: your-project-id
```

---

## 🔐 Seguridad

### Autenticación
- Firebase Auth (Email/Password + Google OAuth)
- Custom Claims para roles y tenantId
- Tokens ID renovados automáticamente
- Persistencia: localStorage (prod) / sessionStorage (opcional)

### Autorización
- **Middleware Next.js:** Redirección básica por auth
- **Client Guards:** `AuthGuard`, `RoleGuard`, `PermissionGuard`, `TenantGuard`, `OwnerGuard`, `SuperAdminGuard`
- **Firestore Rules:** Validación a nivel base de datos
- **Functions:** Verificación `context.auth` + custom claims

### Datos
- Aislamiento por `tenantId` en TODAS las queries
- Validación de esquemas en create/update
- Auditoría inmutable en `auditLogs`
- Encriptación en tránsito (TLS 1.3) y en reposo (Google Cloud)

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test -- --coverage

# E2E (Cypress)
npm run cypress:open
```

### Estructura Tests
```
src/
├── core/
│   ├── auth/__tests__/
│   ├── guards/__tests__/
│   └── template-engine/__tests__/
├── modules/saas/restaurante/__tests__/
├── components/ui/__tests__/
└── app/__tests__/
```

---

## 📚 Documentación Adicional

- [API Reference](./docs/api.md)
- [Module Development Guide](./docs/module-development.md)
- [Template Creation Guide](./docs/templates.md)
- [Deployment Guide](./docs/deployment.md)
- [Security Best Practices](./docs/security.md)

---

## 🤝 Contribuir

1. Fork del repo
2. Crear branch: `git checkout -b feature/nueva-funcionalidad`
3. Desarrollar con tests
4. `npm run type-check && npm run lint && npm run test`
5. Commit: `git commit -m "feat: descripción clara"`
6. Push y Pull Request

### Convenciones
- **Commits:** Conventional Commits (feat, fix, docs, refactor, test, chore)
- **Branches:** feature/, fix/, docs/, refactor/
- **Code Style:** ESLint + Prettier (config en repo)

---

## 📄 Licencia

Proprietary - Work2Job © 2024

---

## 🆘 Soporte

- **Email:** hola@work2job.com
- **Docs:** https://docs.work2job.com
- **Status:** https://status.work2job.com
- **Community:** https://community.work2job.com

---

**Work2Job** — *Trabajando juntos* ⚡
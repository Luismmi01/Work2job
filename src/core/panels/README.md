# Plantilla de paneles de negocio

Un panel de negocio se compone de tres piezas reutilizables:

| Pieza | Archivo | Qué aporta |
|---|---|---|
| Configuración | `src/core/panels/panel-template.ts` | Rutas, navegación, plan, pagos, dominio, módulos del editor y metadatos del admin. |
| Layout | `src/components/layout/BusinessPanelLayout.tsx` | Sidebar, aviso de cobro, suspensión y shell compartido. |
| Servicios | `PanelPaymentsPage`, `CustomDomainCard` | Página de pagos y configuración de dominio listas para reutilizar. |

## Crear un panel para un giro nuevo

1. Registra el panel en `BUSINESS_PANEL_CONFIGS`:

```ts
restaurante: createBusinessPanelConfig({
  id: 'restaurante',
  giro: 'restaurante',
  name: 'Panel Restaurante',
  description: 'Menú, pedidos, reservas y presencia web.',
  basePath: '/restaurante-panel',
  plan: {
    name: 'Restaurante Pro',
    description: 'Operación completa del restaurante.',
    includes: ['Menú digital', 'Pedidos', 'Reservas', 'Editor web', 'Pagos'],
  },
  admin: {
    audience: 'Restaurantes con operación y presencia web',
    moduleId: 'restaurante',
    defaultStatus: 'coming_soon',
  },
}),
```

2. Crea las rutas del panel reutilizando la plantilla:

```tsx
// src/app/restaurante-panel/layout.tsx
const panelConfig = getBusinessPanelConfig('restaurante');

export default function Layout({ children }: { children: React.ReactNode }) {
  const { business } = useDemoLandingBusiness();
  return (
    <BusinessPanelLayout config={panelConfig} business={business}>
      {children}
    </BusinessPanelLayout>
  );
}
```

3. Añade las páginas reutilizando los componentes compartidos:

```tsx
// src/app/restaurante-panel/pagos/page.tsx
const panelConfig = getBusinessPanelConfig('restaurante');

export default function Page() {
  const { business } = useDemoLandingBusiness();
  return <PanelPaymentsPage config={panelConfig} business={business} />;
}
```

4. Añade los módulos exclusivos del editor en
   `src/core/site-builder/modules.ts` (`PANEL_EXCLUSIVE_MODULES`).

## Lo que se hereda automáticamente

- El panel aparece en `/admin/paneles` y en el alta de negocios
  (`ADMIN_PANELS` se deriva de `BUSINESS_PANEL_CONFIGS`).
- Precio mensual/anual por panel desde `/admin/paneles`.
- Página de pagos con plan, métodos y proveedor configurables.
- Dominio personalizado con estado, token y registros DNS.
- Aviso de corte y pantalla de suspensión por falta de pago.

## Dominio personalizado

`src/core/domains/domain-config.ts` deja el ciclo completo:

`not_configured → pending_verification → verified | error`

Incluye validación de hostname, generación de token, registros DNS
(`ALIAS`/`CNAME` + `TXT`) y la interfaz `DomainVerificationProvider`.
El proveedor `demoDomainVerificationProvider` simula la respuesta; para
producción se sustituye por una implementación que consulte el DNS real.

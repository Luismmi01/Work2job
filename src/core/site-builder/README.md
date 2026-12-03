# Site Builder

Base del editor web de Work2Job. El constructor visual vive en
`public/constructor.html` y se muestra dentro de `/constructor` mediante
`ConstructorHost.tsx`.

## Módulos por panel

- `modules.ts` define los **módulos base** que comparten todos los paneles
  (texto, imagen y texto, columnas, galería, reseñas, redes y CTA).
- `PANEL_EXCLUSIVE_MODULES` registra módulos adicionales por panel. Si un panel
  no aparece, usa solo los módulos base.
- El host envía al constructor únicamente los ids habilitados; el constructor
  oculta los chips de los módulos no disponibles.

Para añadir un módulo exclusivo:

```ts
// modules.ts
PANEL_EXCLUSIVE_MODULES.restaurante = [
  {
    id: 'menu',
    label: 'Menú',
    description: 'Platillos con precio y categoría.',
    layouts: [{ id: 'cards', label: 'Tarjetas' }],
    exclusiveTo: ['restaurante'],
  },
];
```

Después hay que añadir su renderizado y editor dentro de `constructor.html`
(o extraerlo a un módulo propio más adelante).

## Persistencia

- **Firestore:** `tenants/{tenantId}/siteBuilders/{siteId}`
  - `state`: estado completo del constructor.
  - `panelId`, `enabledModules`, `schemaVersion`, `updatedAt`...
- **Storage:** `tenants/{tenantId}/siteBuilders/{siteId}/images/{slot}/{archivo}`

Al guardar, `saveSiteBuilder` compara el estado anterior con el nuevo y elimina
de Storage las imágenes gestionadas que ya no se usan (reemplazos o secciones
borradas). Nunca borra URLs externas ni data URLs de la biblioteca local.

## Modo local

Si no hay sesión, tenant o site, el constructor sigue funcionando con
`localStorage` y las imágenes se quedan embebidas. El bridge no bloquea la UI.

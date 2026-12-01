# AGENTS.md — Protocolo de eficiencia de contexto

> Este archivo se carga automáticamente en cada sesión de agente.
> **Regla de oro:** el contexto es un presupuesto, no un almacén. Lee lo que la tarea exige y nada más.

## 1. Flujo obligatorio (4 pasos)

1. **Localizar antes de leer.** Usa `grep`/`glob` para encontrar archivos y símbolos exactos. Nunca abras un archivo "para ver qué hay".
2. **Leer en rodajas.** Empieza con `grep` del símbolo o `read` con `offset`/`limit` (máx. ~150 líneas). Amplía solo si el resultado es insuficiente.
3. **Editar quirúrgico.** Usa `edit` con el fragmento exacto. No reescribas archivos completos para cambios pequeños.
4. **Verificar barato.** Ejecuta `scripts/verify-changed.sh` (typecheck filtrado a tus cambios). No corras el build completo salvo que la tarea lo pida.

## 2. Presupuesto por tarea

| Tarea | Archivos a leer | Tokens objetivo |
|---|---|---|
| Typo / texto / estilo puntual | 1 | < 2k |
| Bug acotado con stack trace | 1–2 | < 8k |
| Feature pequeña | 2–4 | < 20k |
| Feature mediana / refactor | 4–8 | < 40k |
| Solo si es imprescindible | > 8 | plan escrito antes de leer |

Si vas a superar el presupuesto del nivel, **para y escribe un plan breve** con los archivos que necesitas y por qué. Si el plan excede 3 archivos no relacionados, pregunta antes de continuar.

## 3. Mapa del proyecto (coste en líneas)

No leas estos archivos completos sin motivo. Usa `grep` sobre ellos.

### Núcleo
| Archivo | Líneas | Cuándo leerlo |
|---|---|---|
| `src/types/index.ts` | 1040 | Solo el tipo exacto: `grep -n "NombreDelTipo"` |
| `src/types/modules.ts` | 518 | Contratos de módulos SaaS |
| `src/core/context/multi-tenant-context.tsx` | 437 | Tenant/provider, hooks de contexto |
| `src/core/auth/firebase-auth.ts` | 356 | Login, sesión, roles |
| `src/core/guards/route-guards.tsx` | 493 | Protección de rutas |
| `src/core/template-engine/engine.ts` | 853 | Renderizado de plantillas por giro |
| `src/core/design-system/index.ts` | 449 | Tokens/componentes base |

### Firebase
| Archivo | Líneas | Cuándo |
|---|---|---|
| `src/firebase/collections/schema.ts` | 832 | Modelo de datos: buscar la colección |
| `src/firebase/functions/index.ts` | 758 | Cloud Functions: buscar la función |
| `src/firebase/hooks/index.ts` | 402 | Hooks de datos |
| `src/firebase/config/firebase.ts` | 244 | Cliente |
| `src/firebase/config/firebase-admin.ts` | 211 | Admin/SDK servidor |
| `src/firebase/rules/firestore.rules` | 274 | Reglas: buscar `match /coleccion` |
| `src/firebase/rules/storage.rules` | 182 | Reglas de storage |

### Módulos SaaS (aislados entre sí)
| Archivo | Líneas |
|---|---|
| `src/modules/saas/index.ts` | 91 |
| `src/modules/saas/plantilla-base/index.ts` | 247 |
| `src/modules/saas/restaurante/index.ts` | 637 |

**Aislamiento estricto:** un cambio en `modules/saas/<giro>/` no debe tocar otro giro, `core/` ni `types/` salvo que la tarea lo exija explícitamente.

### UI / App
| Archivo | Líneas |
|---|---|
| `src/app/(landing)/page.tsx` | 573 |
| `src/app/providers.tsx` | 82 |
| `src/components/ui/Card.tsx` | 257 |
| `src/components/ui/Input.tsx` | 128 |
| `src/components/ui/Button.tsx` | 97 |
| `src/components/index.ts` | 32 |
| `src/lib/index.ts` | 431 |
| `src/middleware.ts` | 143 |
| `src/styles/globals.css` | 242 |

Scripts:
- `functions/` — código de Firebase Functions (leer solo la función afectada).
- `node_modules/`, `.next/`, `package-lock.json` — **nunca** leer ni buscar.

Regenerar el mapa cuando cambie el tamaño del proyecto: `scripts/project-map.sh`.

## 4. Reglas de lectura

- **Prohibido** `cat` de archivos completos > 300 líneas. Usa `grep -n` + `read -A/-B` equivalente (`offset`/`limit`).
- **Prohibido** leer `README.md` (633 líneas) completo: usa `grep -n "##"` para el índice y lee solo la sección.
- **Prohibido** listar recursivamente todo el repo sin filtro (`find . -type f`): filtra por `src/**/*.tsx`, etc.
- Para entender un símbolo: `grep -n "simbolo" -r src` y luego `read` de ±40 líneas alrededor.
- Si un archivo no aparece en el mapa y la tarea no lo menciona, **no lo leas**.

## 5. Verificación barata

```bash
scripts/verify-changed.sh        # typecheck filtrado a archivos modificados
scripts/verify-changed.sh HEAD~1 # contra otra base
scripts/project-map.sh           # mapa compacto con líneas
```

- Typecheck global (`npm run type-check`) solo antes de cerrar una feature.
- Tests: `npx jest <ruta-del-test>` — nunca la suite completa por defecto.
- Build (`npm run build`) solo si la tarea toca routing, config o despliegue.

## 6. Salida al usuario

- Resumen en ≤ 10 líneas: qué cambió, archivos tocados, cómo se verificó.
- No pegues archivos completos ni diffs gigantes; cita archivo:línea.
- Si algo quedó sin verificar, dilo explícitamente.

## 7. Anti-patrones (si te descubres haciéndolo, detente)

- "Voy a leer todo el proyecto para entenderlo" → usa el mapa y `grep`.
- "Reescribo el archivo entero" → `edit` quirúrgico.
- "Corro todos los tests por si acaso" → test del archivo afectado.
- "Abro node_modules para ver la firma" → `grep` en `node_modules/<pkg>/dist/*.d.ts` o consulta la doc.
- "Repito la lectura del mismo archivo" → anota lo relevante en el plan, no lo releas.

## 8. Criterio de terminado

1. Cambio aplicado con el mínimo de archivos posibles.
2. `scripts/verify-changed.sh` sin errores.
3. Resumen con archivos y verificación.
4. Sin lecturas fuera del presupuesto de la sección 2 (si las hubo, justificarlo).

/**
 * Work2Job - Constructor de sitios
 * Editor visual integrado a pantalla completa (base: public/constructor.html).
 */

import { Suspense } from 'react';
import { ConstructorHost } from './ConstructorHost';

export default function ConstructorPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 flex items-center justify-center bg-white text-sm text-navy-600">
          Cargando constructor…
        </div>
      }
    >
      <ConstructorHost />
    </Suspense>
  );
}

/**
 * Work2Job - Landing Editor Placeholder
 * Acceso al editor de la página web. Se construirá posteriormente.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LayoutTemplate, Clock, Sparkles } from 'lucide-react';

export default function LandingEditorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-navy-950">Editor de página web</h2>
        <p className="mt-1 text-navy-600">
          Personaliza el diseño, las secciones y el contenido de tu landing page.
        </p>
      </div>

      <Card className="p-8">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50">
            <LayoutTemplate className="h-8 w-8 text-navy-600" aria-hidden="true" />
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Próximamente
          </span>
          <h3 className="mt-4 text-lg font-semibold text-navy-950">
            El editor está en preparación
          </h3>
          <p className="mt-2 text-navy-600">
            Estamos construyendo el editor visual de landing pages. Mientras tanto, puedes dejar
            listos tu logo, nombre y lema desde <strong>Mi negocio</strong>.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button disabled leftIcon={<Sparkles className="h-4 w-4" />}>
              Abrir editor
            </Button>
            <Link
              href="/landing-panel/negocio"
              className="text-sm font-medium text-navy-950 hover:underline"
            >
              Configurar mis datos →
            </Link>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-navy-500">
          Lo que podrás hacer
        </h3>
        <ul className="mt-3 grid gap-2 text-sm text-navy-600 sm:grid-cols-2">
          <li>Elegir una plantilla para tu giro</li>
          <li>Editar textos e imágenes</li>
          <li>Agregar formulario de contacto y WhatsApp</li>
          <li>Publicar y actualizar tu sitio</li>
        </ul>
      </Card>
    </div>
  );
}

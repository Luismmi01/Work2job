/**
 * Work2Job - Editor web (compatibilidad)
 * La ruta antigua redirige al constructor integrado.
 */

import { redirect } from 'next/navigation';

export default function LandingEditorPage() {
  redirect('/constructor?panel=landing');
}

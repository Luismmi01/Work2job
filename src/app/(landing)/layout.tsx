/**
 * Work2Job - Landing Route Group Layout
 * Wrapper para páginas públicas (la landing misma renderiza header/footer)
 */

import React, { ReactNode } from 'react';

export default function LandingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

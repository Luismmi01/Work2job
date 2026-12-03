/**
 * Work2Job - AppShell
 * Layout compartido para todos los paneles del sistema.
 * Garantiza la misma continuidad visual: sidebar, header móvil y contenido.
 */

'use client';

import React, { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/core/design-system';
import { Menu, X, type LucideIcon } from 'lucide-react';

export interface AppShellNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export interface AppShellProps {
  children: ReactNode;
  navItems: AppShellNavItem[];
  brandHref: string;
  brandLabel?: string;
  brandBadge?: string;
  navAriaLabel?: string;
  sidebarTop?: ReactNode;
  sidebarFooter?: ReactNode;
}

export function AppShell({
  children,
  navItems,
  brandHref,
  brandLabel = 'Work2Job',
  brandBadge,
  navAriaLabel = 'Navegación principal',
  sidebarTop,
  sidebarFooter,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-navy-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-navy-800 bg-navy-950 text-white transition-transform duration-fast lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label={navAriaLabel}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-navy-800 px-4">
            <Link
              href={brandHref}
              className="flex items-center gap-2 text-xl font-bold text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[10px] font-black text-navy-950">
                W2
              </span>
              <span>{brandLabel}</span>
              {brandBadge && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy-100">
                  {brandBadge}
                </span>
              )}
            </Link>
            <button
              className="rounded-lg p-2 text-navy-200 hover:bg-white/10 lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {sidebarTop && <div className="border-b border-navy-800 p-4">{sidebarTop}</div>}

          <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label={navAriaLabel}>
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href ||
                  (item.href !== '/' && Boolean(pathname?.startsWith(item.href + '/')));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-navy-200 hover:bg-white/10 hover:text-white'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {sidebarFooter && <div className="border-t border-navy-800 p-4">{sidebarFooter}</div>}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
        <header className="sticky top-0 z-30 h-16 border-b border-navy-800 bg-navy-950 lg:hidden">
          <div className="flex h-full items-center justify-between px-4">
            <button
              className="rounded-lg p-2 text-navy-200 hover:bg-white/10"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu className="h-6 w-6" />
            </button>
            <span className="flex items-center gap-2 text-xl font-bold text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[10px] font-black text-navy-950">
                W2
              </span>
              {brandLabel}
              {brandBadge && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy-100">
                  {brandBadge}
                </span>
              )}
            </span>
            <div className="w-10" />
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 lg:pl-8" id="main-content" role="main">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;

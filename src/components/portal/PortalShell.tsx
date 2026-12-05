import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PortalIcons } from './PortalIcons';

export interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

interface PortalShellProps {
  portalLabel: string;
  portalSwitchHref: string;
  portalSwitchLabel: string;
  userName: string;
  userMeta: string;
  groups: NavGroup[];
  activeId: string;
  onSelect: (id: string) => void;
  onResetDemo: () => void;
  onLogout: () => void;
  pageTitle: string;
  pageSubtitle: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

export default function PortalShell({
  portalLabel,
  portalSwitchHref,
  portalSwitchLabel,
  userName,
  userMeta,
  groups,
  activeId,
  onSelect,
  onResetDemo,
  onLogout,
  pageTitle,
  pageSubtitle,
  headerAction,
  children,
}: PortalShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeDrawerRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const closeMobile = () => {
    setMobileOpen(false);
    menuTriggerRef.current?.focus();
  };

  const handleNavClick = (id: string) => {
    onSelect(id);
    if (mobileOpen) setMobileOpen(false);
  };

  const renderNavGroups = (isCompact: boolean) => (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          {!isCompact && (
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.1em] text-[#47617f]">
              {group.label}
            </p>
          )}
          <ul className="space-y-1.5">
            {group.items.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    aria-label={isCompact ? item.label : undefined}
                    title={isCompact ? item.label : undefined}
                    className={`group relative flex min-h-[44px] w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                      isCompact ? 'justify-center px-2' : ''
                    } ${
                      active
                        ? 'bg-[#042c60] text-white'
                        : 'text-[#042c60] hover:bg-[#edf5ff] active:bg-[#ddf4ff]'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#ffe95c]"
                      />
                    )}
                    <span className={`shrink-0 ${active ? 'text-[#ffe95c]' : 'text-[#47617f] group-hover:text-[#042c60]'}`}>
                      {item.icon}
                    </span>
                    {!isCompact && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
                    {!isCompact && typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          active ? 'bg-[#ffe95c] text-[#042c60]' : 'bg-[#ddf4ff] text-[#0b5e8a]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#f4f9ff] text-[#042c60]">
      <div className="mx-auto flex min-h-dvh max-w-[1480px]">
        <aside
          aria-label={`Navigasi ${portalLabel}`}
          className={`hidden shrink-0 flex-col border-r border-[#042c60]/12 bg-white transition-[width] duration-200 lg:flex ${
            collapsed ? 'w-[84px]' : 'w-[272px]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#042c60]/18 px-4 py-4">
            <a
              href="/"
              className={`flex min-w-0 items-center gap-3 ${collapsed ? 'justify-center' : ''}`}
              aria-label="Kembali ke beranda Santri Pedia"
            >
              <img
                src="/images/logo.png"
                alt="Logo Santri Pedia"
                width="40"
                height="40"
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
              {!collapsed && (
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[15px] font-bold text-[#042c60]">Santri Pedia</span>
                  <span className="block truncate text-xs font-semibold text-[#0b5e8a]">{portalLabel}</span>
                </span>
              )}
            </a>
            {!collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-expanded="true"
                aria-label="Lipat sidebar navigasi"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[#7a92ad]/50 text-[#042c60] transition-colors hover:bg-[#edf5ff]"
              >
                {PortalIcons.panelCollapse({ className: 'h-5 w-5' })}
              </button>
            )}
          </div>

          {collapsed && (
            <div className="flex justify-center border-b border-dashed border-[#042c60]/18 py-3">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-expanded="false"
                aria-label="Bentangkan sidebar navigasi"
                className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#7a92ad]/50 text-[#042c60] transition-colors hover:bg-[#edf5ff]"
              >
                {PortalIcons.panelCollapse({ className: 'h-5 w-5' })}
              </button>
            </div>
          )}

          <nav className="flex-1 overflow-y-auto px-3 py-5">{renderNavGroups(collapsed)}</nav>

          <div className="border-t border-dashed border-[#042c60]/18 p-3">
            {!collapsed && (
              <div className="mb-3 rounded-[14px] bg-[#f4f9ff] px-3.5 py-3">
                <p className="truncate text-sm font-bold text-[#042c60]">{userName}</p>
                <p className="truncate text-xs font-medium text-[#47617f]">{userMeta}</p>
              </div>
            )}
            <a
              href={portalSwitchHref}
              title={collapsed ? portalSwitchLabel : undefined}
              aria-label={collapsed ? portalSwitchLabel : undefined}
              className={`mb-2 flex min-h-[44px] items-center gap-2.5 rounded-[12px] border border-[#7a92ad]/60 bg-white px-3 text-xs font-bold text-[#042c60] transition-colors hover:bg-[#edf5ff] ${
                collapsed ? 'justify-center px-2' : ''
              }`}
            >
              {PortalIcons.external({ className: 'h-4 w-4 shrink-0 text-[#0b5e8a]' })}
              {!collapsed && <span className="truncate">{portalSwitchLabel}</span>}
            </a>
            <button
              type="button"
              onClick={onLogout}
              title={collapsed ? 'Keluar ke halaman login' : undefined}
              aria-label={collapsed ? 'Keluar ke halaman login' : undefined}
              className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 text-xs font-bold text-[#991b1b] transition-colors hover:bg-[#fee2e2]/60 ${
                collapsed ? 'justify-center px-2' : ''
              }`}
            >
              {PortalIcons.logout({ className: 'h-4 w-4 shrink-0' })}
              {!collapsed && <span>Keluar</span>}
            </button>
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label={`Menu ${portalLabel}`}>
            <button
              type="button"
              aria-label="Tutup panel menu"
              onClick={closeMobile}
              className="fixed inset-0 bg-[#042c60]/45"
            />
            <div className="relative z-10 flex h-full w-[min(300px,86vw)] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-dashed border-[#042c60]/18 px-4 py-4">
                <a href="/" className="flex items-center gap-2.5">
                  <img src="/images/logo.png" alt="Logo Santri Pedia" width="36" height="36" className="h-9 w-9 rounded-full object-cover" />
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-[#042c60]">Santri Pedia</span>
                    <span className="block text-xs font-semibold text-[#0b5e8a]">{portalLabel}</span>
                  </span>
                </a>
                <button
                  ref={closeDrawerRef}
                  type="button"
                  onClick={closeMobile}
                  aria-label="Tutup menu navigasi"
                  className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#7a92ad]/50 text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {PortalIcons.close({ className: 'h-5 w-5' })}
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4">{renderNavGroups(false)}</nav>

              <div className="border-t border-dashed border-[#042c60]/18 p-3">
                <div className="mb-3 rounded-[14px] bg-[#f4f9ff] px-3.5 py-2.5">
                  <p className="truncate text-sm font-bold text-[#042c60]">{userName}</p>
                  <p className="truncate text-xs font-medium text-[#47617f]">{userMeta}</p>
                </div>
                <a
                  href={portalSwitchHref}
                  className="mb-2 flex min-h-[44px] items-center gap-2.5 rounded-[12px] border border-[#7a92ad]/60 px-3 text-xs font-bold text-[#042c60] hover:bg-[#edf5ff]"
                >
                  {PortalIcons.external({ className: 'h-4 w-4 text-[#0b5e8a]' })}
                  <span>{portalSwitchLabel}</span>
                </a>
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 text-xs font-bold text-[#991b1b] hover:bg-[#fee2e2]/60"
                >
                  {PortalIcons.logout({ className: 'h-4 w-4' })}
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b border-[#042c60]/12 bg-[#fff3b0] px-4 py-2 text-xs font-semibold text-[#042c60] sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="leading-snug">
                Mode Simulasi Lokal: data contoh tersimpan di browser ini dan disiapkan untuk backend Bun + Elysia.js + PostgreSQL.
              </p>
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#042c60]/30 bg-white px-3.5 py-1.5 text-xs font-bold text-[#042c60] transition-colors hover:bg-[#042c60] hover:text-[#ffe95c]"
              >
                {PortalIcons.refresh({ className: 'h-3.5 w-3.5' })}
                <span>Reset Data Contoh</span>
              </button>
            </div>
          </div>

          <header className="sticky top-0 z-30 border-b border-[#042c60]/10 bg-white/95 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  ref={menuTriggerRef}
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-expanded={mobileOpen}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[12px] border border-[#7a92ad]/70 bg-white px-3 text-sm font-bold text-[#042c60] hover:bg-[#edf5ff] lg:hidden"
                >
                  {PortalIcons.menu({ className: 'h-5 w-5' })}
                  <span>Menu</span>
                </button>
                <div className="min-w-0">
                  <h1 className="font-display truncate text-[22px] leading-tight text-[#042c60] sm:text-[26px]">
                    {pageTitle}
                  </h1>
                  <p className="truncate text-xs font-medium text-[#47617f] sm:text-sm">{pageSubtitle}</p>
                </div>
              </div>
              {headerAction && <div className="shrink-0">{headerAction}</div>}
            </div>
          </header>

          <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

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
  onEditProfile: () => void;
  onLogout: () => void;
  showCart?: boolean;
  cartCount?: number;
  onOpenCart?: () => void;
  pageTitle: string;
  pageSubtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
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
  onEditProfile,
  onLogout,
  showCart = false,
  cartCount = 0,
  onOpenCart,
  pageTitle,
  headerAction,
  children,
}: PortalShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRootRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = mobileDrawerRootRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (root) root.inert = !mobileOpen;
    if (!mobileOpen) return;
    const focusTimer = window.setTimeout(() => closeDrawerRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node) &&
        profileTriggerRef.current &&
        !profileTriggerRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        profileTriggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [profileMenuOpen]);

  const userInitials = getInitials(userName);

  const closeMobile = () => {
    setMobileOpen(false);
    menuTriggerRef.current?.focus();
  };

  const handleNavClick = (id: string) => {
    onSelect(id);
    if (mobileOpen) setMobileOpen(false);
  };

  const renderNavGroups = (isCompact: boolean, animateMobile = false) => {
    let itemIdx = 0;
    return (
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
                const delayMs = animateMobile ? Math.min(itemIdx * 35, 220) : 0;
                itemIdx += 1;
                return (
                  <li
                    key={item.id}
                    style={animateMobile ? { transitionDelay: mobileOpen ? `${delayMs}ms` : '0ms' } : undefined}
                    className={
                      animateMobile
                        ? `transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                            mobileOpen ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0'
                          }`
                        : undefined
                    }
                  >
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
  };

  return (
    <div className="min-h-dvh w-full bg-[#f4f9ff] text-[#042c60] lg:h-dvh lg:overflow-hidden">
      <div className="flex min-h-dvh w-full lg:h-full">
        <aside
          aria-label={`Navigasi ${portalLabel}`}
          className={`hidden shrink-0 flex-col border-r border-[#042c60]/12 bg-white transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:flex lg:h-full ${
            collapsed ? 'w-[84px]' : 'w-[272px]'
          }`}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-dashed border-[#042c60]/18 px-4 py-4">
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
            <div className="flex shrink-0 justify-center border-b border-dashed border-[#042c60]/18 py-3">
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

          <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-5">{renderNavGroups(collapsed)}</nav>

          <div className="shrink-0 border-t border-dashed border-[#042c60]/18 p-3">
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

        <div
          ref={mobileDrawerRootRef}
          aria-hidden={!mobileOpen}
          className={`fixed inset-0 z-50 flex lg:hidden transition-[visibility] duration-300 motion-reduce:transition-none ${
            mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
          }`}
          role="dialog"
          aria-modal={mobileOpen ? 'true' : undefined}
          aria-label={`Menu ${portalLabel}`}
        >
          <button
            type="button"
            tabIndex={mobileOpen ? 0 : -1}
            aria-label="Tutup panel menu"
            onClick={closeMobile}
            className={`fixed inset-0 bg-[#042c60]/45 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
              mobileOpen ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div
            className={`relative z-10 flex h-full w-[min(300px,86vw)] flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              mobileOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-dashed border-[#042c60]/18 px-4 py-4">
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
                className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#7a92ad]/50 text-[#042c60] transition-colors hover:bg-[#edf5ff]"
              >
                {PortalIcons.close({ className: 'h-5 w-5' })}
              </button>
            </div>

            <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">{renderNavGroups(false, true)}</nav>

            <div className="shrink-0 border-t border-dashed border-[#042c60]/18 p-3">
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

        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:h-full lg:overflow-y-auto">
          <header className="sticky top-0 z-30 shrink-0 border-b border-[#042c60]/10 bg-white/95 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <button
                  ref={menuTriggerRef}
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-expanded={mobileOpen}
                  aria-label="Buka menu navigasi"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[#7a92ad]/60 bg-white text-[#042c60] transition-transform duration-150 hover:bg-[#edf5ff] active:scale-95 lg:hidden"
                >
                  {PortalIcons.menu({ className: 'h-5 w-5' })}
                </button>
                <h1 className="font-display min-w-0 truncate text-[20px] leading-tight text-[#042c60] sm:text-[24px]">
                  {pageTitle}
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                {headerAction && <div className="shrink-0">{headerAction}</div>}

                {showCart && onOpenCart && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    aria-label={cartCount > 0 ? `Buka keranjang (${cartCount} kelas)` : 'Buka keranjang kelas'}
                    className="relative inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-[#042c60]/15 bg-[#f4f9ff] px-3 text-sm font-bold text-[#042c60] transition-colors hover:border-[#042c60]/40 hover:bg-[#edf5ff]"
                  >
                    {PortalIcons.cart({ className: 'h-5 w-5 shrink-0' })}
                    <span className="hidden md:inline">Keranjang</span>
                    {cartCount > 0 && (
                      <span className="inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#042c60] px-1.5 text-[11px] font-bold text-[#ffe95c]">
                        {cartCount}
                      </span>
                    )}
                  </button>
                )}

                <div className="relative">
                  <button
                    ref={profileTriggerRef}
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-haspopup="menu"
                    aria-expanded={profileMenuOpen}
                    aria-label="Buka menu profil akun"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#042c60]/15 bg-white py-1 pl-1.5 pr-2.5 text-left transition-colors hover:border-[#042c60]/40 hover:bg-[#f4f9ff] sm:gap-2.5 sm:pr-3"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#042c60] text-xs font-extrabold text-[#ffe95c]"
                    >
                      {userInitials}
                    </span>
                    <span className="hidden max-w-[150px] leading-tight sm:block">
                      <span className="block truncate text-xs font-bold text-[#042c60]">{userName}</span>
                      <span className="block truncate text-[11px] font-medium text-[#47617f]">{portalLabel}</span>
                    </span>
                    <span
                      className={`shrink-0 text-[#47617f] transition-transform duration-200 ${
                        profileMenuOpen ? 'rotate-180' : ''
                      }`}
                    >
                      {PortalIcons.chevronDown({ className: 'h-4 w-4' })}
                    </span>
                  </button>

                  <div
                    ref={profileMenuRef}
                    role="menu"
                    aria-label="Menu profil"
                    aria-hidden={!profileMenuOpen}
                    className={`absolute right-0 top-full z-40 mt-2 w-64 origin-top-right rounded-[18px] border border-[#042c60]/15 bg-white p-2 shadow-xl transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      profileMenuOpen
                        ? 'visible translate-y-0 scale-100 opacity-100 pointer-events-auto'
                        : 'invisible -translate-y-1.5 scale-95 opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="border-b border-dashed border-[#042c60]/15 px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-[#042c60]">{userName}</p>
                      <p className="truncate text-xs font-medium text-[#47617f]">{userMeta}</p>
                    </div>
                    <div className="mt-1.5 space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={profileMenuOpen ? 0 : -1}
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onEditProfile();
                        }}
                        className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 text-left text-sm font-semibold text-[#042c60] transition-colors hover:bg-[#edf5ff]"
                      >
                        {PortalIcons.user({ className: 'h-4 w-4 shrink-0 text-[#0b5e8a]' })}
                        <span>Edit Profile</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={profileMenuOpen ? 0 : -1}
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogout();
                        }}
                        className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 text-left text-sm font-semibold text-[#991b1b] transition-colors hover:bg-[#fee2e2]/70"
                      >
                        {PortalIcons.logout({ className: 'h-4 w-4 shrink-0' })}
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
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

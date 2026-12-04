import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, matchPath, useLocation, type To } from 'react-router'

import ModulesReturnLink from '../components/common/ModulesReturnLink'
import SidebarProfileLink from '../components/common/SidebarProfileLink'
import NavigationIcon, {
  type NavigationIconName,
} from '../components/common/NavigationIcon'
import NavigationDrawer from '../components/ui/NavigationDrawer'
import { appThemeClass, focusRing } from '../constants/designTokens'
import { useAuth } from '../hooks/useAuth'

export default function SidebarWorkspaceLayout({
  idPrefix,
  title,
  home,
  icon,
  links,
  mobileHeaderOnly = false,
  mainClassName = '',
  children,
}: {
  idPrefix: string
  title: string
  home: string
  icon: NavigationIconName
  links: ReadonlyArray<{
    to: To
    label: string
    icon: NavigationIconName
    current?: boolean
  }>
  mobileHeaderOnly?: boolean
  mainClassName?: string
  children: ReactNode
}) {
  const { activeMembership } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const sidebarId = `${idPrefix}-sidebar`
  const mainId = `${idPrefix}-main`
  const hiddenLabel = collapsed ? 'lg:sr-only' : ''

  useEffect(() => setMobileOpen(false), [location.pathname, location.hash])

  return (
    <div className={`workspace-shell flex min-h-dvh ${appThemeClass.shell}`}>
      <a
        href={`#${mainId}`}
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
        }}
        inert={mobileOpen || undefined}
        className={`fixed left-3 top-3 z-[80] -translate-y-20 rounded-[var(--radius-control)] bg-[var(--color-panel-bg)] px-4 py-2 focus:translate-y-0 ${focusRing}`}
      >
        Pular para o conteúdo
      </a>
      <NavigationDrawer
        id={sidebarId}
        label={`Menu de ${title}`}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        returnFocusRef={menuRef}
        className={`workspace-sidebar ${collapsed ? 'lg:w-[var(--size-sidebar-collapsed)]' : ''}`}
      >
        <div
          className={`flex min-h-[4.5rem] items-center gap-2 border-b border-[var(--color-sidebar-border)] px-3 ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}
        >
          <Link
            to={home}
            onClick={() => setMobileOpen(false)}
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-[var(--radius-control)] ${collapsed ? 'lg:hidden' : ''} ${focusRing}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] bg-[var(--color-sidebar-icon-bg)] text-[var(--color-sidebar-icon-text)]">
              <NavigationIcon name={icon} />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-bold text-[var(--color-text-strong)]">
                {title}
              </span>
              <span className="app-caption block truncate">
                {activeMembership?.organization.name}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Fechar navegação"
            data-overlay-close
            onClick={() => setMobileOpen(false)}
            className={`grid size-10 shrink-0 place-items-center rounded-[var(--radius-control)] lg:hidden ${focusRing}`}
          >
            <NavigationIcon name="close" />
          </button>
          <button
            type="button"
            aria-label={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
            title={collapsed ? 'Expandir navegação' : 'Recolher navegação'}
            aria-expanded={!collapsed}
            aria-controls={sidebarId}
            onClick={() => setCollapsed((value) => !value)}
            className={`hidden size-10 shrink-0 place-items-center rounded-[var(--radius-control)] hover:bg-[var(--color-nav-item-hover-bg)] lg:grid ${focusRing}`}
          >
            <NavigationIcon
              name={collapsed ? 'chevron-right' : 'chevron-left'}
            />
          </button>
        </div>
        <nav
          aria-label={`Navegação de ${title}`}
          className={`flex-1 overflow-y-auto overscroll-contain p-3 py-4 ${collapsed ? 'lg:px-1.5' : ''}`}
        >
          <div className="mb-4 border-b border-[var(--color-sidebar-border)] pb-4">
            <ModulesReturnLink
              isCollapsed={collapsed}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
          <p className={`app-nav-section mb-2 px-3 ${hiddenLabel}`}>{title}</p>
          <ul className="space-y-1">
            {links.map(({ to, label, icon, current }) => {
              const pathname = typeof to === 'string' ? to : to.pathname
              const isActive =
                current ??
                Boolean(
                  pathname &&
                  matchPath({ path: pathname, end: false }, location.pathname),
                )

              return (
                <li key={label}>
                  <Link
                    to={to}
                    title={label}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`app-nav-label flex min-h-[var(--size-nav-item)] items-center gap-3 rounded-[var(--radius-nav-item)] px-3 ${collapsed ? 'lg:justify-center lg:px-2' : ''} ${isActive ? 'bg-[var(--color-nav-item-active-bg)] text-[var(--color-nav-item-active-text)] ring-1 ring-inset ring-[var(--color-nav-active-border)]' : 'text-[var(--color-nav-item-text)] hover:bg-[var(--color-nav-item-hover-bg)]'} ${focusRing}`}
                  >
                    <NavigationIcon name={icon} />
                    <span className={hiddenLabel}>{label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <SidebarProfileLink
          isCollapsed={collapsed}
          onNavigate={() => setMobileOpen(false)}
        />
      </NavigationDrawer>
      <div
        className="flex min-h-dvh min-w-0 flex-1 flex-col"
        inert={mobileOpen || undefined}
        aria-hidden={mobileOpen || undefined}
      >
        <header
          className={`workspace-header sticky top-0 z-40 flex min-h-[4.5rem] items-center gap-3 border-b px-4 sm:px-6 lg:px-8 ${mobileHeaderOnly ? 'lg:hidden' : ''} ${appThemeClass.topbar}`}
        >
          <button
            ref={menuRef}
            type="button"
            aria-label="Abrir navegação"
            aria-expanded={mobileOpen}
            aria-controls={sidebarId}
            onClick={() => setMobileOpen(true)}
            className={`grid size-9 place-items-center rounded-[var(--radius-control)] lg:hidden ${focusRing}`}
          >
            <NavigationIcon name="menu" />
          </button>
          <span className="min-w-0 truncate text-sm font-medium">
            {mobileHeaderOnly ? title : activeMembership?.organization.name}
          </span>
          {!mobileHeaderOnly && (
            <span className="app-caption ml-auto hidden sm:block">{title}</span>
          )}
        </header>
        <main
          id={mainId}
          ref={mainRef}
          tabIndex={-1}
          className={`workspace-main min-w-0 flex-1 outline-none ${mainClassName}`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}

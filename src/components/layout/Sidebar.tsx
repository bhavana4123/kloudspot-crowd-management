import {
  LayoutDashboard,
  ClipboardList,
  LogOut,
  Menu,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from 'react-i18next'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

const navigation = [
  {
    name: 'overview',
    path: '/overview',
    icon: LayoutDashboard,
  },
  {
    name: 'crowdEntries',
    path: '/crowd-entries',
    icon: ClipboardList,
  },
]

export default function Sidebar({
  collapsed,
  onToggle,
}: SidebarProps) {
  const { logout } = useAuth()
  const { t } = useTranslation()

  return (
    <aside
      className={`sticky top-0 max-md:w-14 max-md:[&_span]:hidden max-md:[&_button]:justify-center max-md:[&_a]:justify-center max-md:[&_a]:px-1 max-md:[&_button]:px-1 h-screen shrink-0
        flex flex-col text-white bg-[#243638]
        bg-cover bg-center transition-all duration-300
        ${collapsed ? 'w-[72px]' : 'w-[240px]'}`}
      style={{
        backgroundImage:
          "url('/images/sidebar-background.png')",
      }}
    >
      {/* Branding */}
      <div
        className="h-[72px] hidden md:flex items-center
        justify-between px-4"
      >
        {!collapsed && (
          <div
            dir="ltr"
            className="flex items-center gap-1"
          >
            <img
              src="/images/kloudspot-icon.png"
              alt=""
              className="w-6 h-8 object-contain"
            />

            <span className="text-xl font-bold tracking-tight">
              kloudspot
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={
            collapsed
              ? t('expandSidebar')
              : t('collapseSidebar')
          }
          aria-expanded={!collapsed}
          className="p-2 rounded-md hover:bg-white/10
          transition-colors mx-auto"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 space-y-2 mt-4">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              aria-label={t(item.name)}
              title={
                collapsed
                  ? t(item.name)
                  : undefined
              }
              className={({ isActive }) =>
                `relative flex items-center gap-3
                px-4 py-3 rounded-md transition-colors
                ${collapsed ? 'justify-center' : ''}
                ${
                  isActive
                    ? 'bg-white/20 font-medium'
                    : 'hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute start-0 top-2 bottom-2
                      w-[3px] rounded-full bg-white"
                    />
                  )}

                  <Icon
                    size={20}
                    className="shrink-0"
                  />

                  {!collapsed && (
                    <span className="text-sm">
                      {t(item.name)}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-3">
        <button
          type="button"
          onClick={logout}
          aria-label={t('logout')}
          title={
            collapsed
              ? t('logout')
              : undefined
          }
          className={`w-full flex items-center gap-3
          px-4 py-3 rounded-md hover:bg-white/10
          transition-colors
          ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut
            size={20}
            className="shrink-0 rtl:rotate-180"
          />

          {!collapsed && (
            <span className="text-sm">
              {t('logout')}
            </span>
          )}
        </button>
      </div>
    </aside>
  )
}
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Sidebar from './Sidebar'
import Header from './Header'

import { useSites } from '../../hooks/useSites'
import { useSocket } from '../../hooks/useSocket'

import type { Site } from '../../types/site'

export interface DashboardContext {
  selectedSite: Site | null
  socket: ReturnType<typeof useSocket>
}

export default function DashboardLayout() {
  const { t, i18n } = useTranslation()

  const [collapsed, setCollapsed] = useState(false)

  const {
    sites,
    selectedSite,
    selectedSiteId,
    setSelectedSiteId,
    loading,
    error,
    retry,
  } = useSites()

  const socket = useSocket()

  const isArabic =
    i18n.resolvedLanguage === 'ar'

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen flex bg-[#F5F6F8]"
    >
      <Sidebar
        collapsed={collapsed}
        onToggle={() =>
          setCollapsed((previous) => !previous)
        }
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          sites={sites}
          selectedSiteId={selectedSiteId}
          onSiteChange={setSelectedSiteId}
          loading={loading}
          alerts={socket.alerts}
          connected={socket.connected}
        />

        <main className="flex-1 min-w-0 p-3 sm:p-4 lg:p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 bg-red-50
              text-red-600 rounded-md text-sm"
            >
              {t('siteLoadingError')}
              <button className="ms-2 underline" onClick={() => retry()}>{t('retry')}</button>
            </div>
          )}

          <Outlet
            context={{
              selectedSite,
              socket,
            }}
          />
        </main>
      </div>
    </div>
  )
}
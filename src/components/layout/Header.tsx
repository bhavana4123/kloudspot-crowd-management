import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import {
  Bell,
  UserRound,
  AlertTriangle,
  CheckCheck,
  X,
  LogOut,
} from 'lucide-react'

import SiteSelector from '../SiteSelector'
import type { Site } from '../../types/site'
import type { AlertEvent } from '../../hooks/useSocket'

interface HeaderProps {
  sites: Site[]
  selectedSiteId: string
  onSiteChange: (siteId: string) => void
  loading: boolean
  alerts: AlertEvent[]
  connected: boolean
}

function severityStyle(severity: string) {
  switch (severity.toLowerCase()) {
    case 'high':
      return 'bg-red-50 text-red-600'
    case 'medium':
      return 'bg-amber-50 text-amber-600'
    case 'low':
      return 'bg-green-50 text-green-600'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}

export default function Header({
  sites,
  selectedSiteId,
  onSiteChange,
  loading,
  alerts,
  connected,
}: HeaderProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()

  const isArabic = i18n.resolvedLanguage === 'ar'

  const changeLanguage = (language: 'en' | 'ar') => {
    void i18n.changeLanguage(language)
  }

  const [showProfile, setShowProfile] = useState(false)

  const [showNotifications, setShowNotifications] =
    useState(false)

  const [readIds, setReadIds] =
    useState<Set<string>>(new Set())

  const profileRef = useRef<HTMLDivElement>(null)
  const notificationRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    setShowProfile(false)
    logout()
    navigate('/login', { replace: true })
  }

  const unreadCount = alerts.filter(
    (alert) => !readIds.has(alert.eventId)
  ).length

  const markAllAsRead = () => {
    setReadIds(
      new Set(alerts.map((alert) => alert.eventId))
    )
  }

  const markAsRead = (eventId: string) => {
    setReadIds((previous) => {
      const updated = new Set(previous)
      updated.add(eventId)
      return updated
    })
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false)
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfile(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowNotifications(false)
        setShowProfile(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleClickOutside
    )

    document.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      )

      document.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [])

  return (
    <header
      className="sticky top-0 z-30 min-h-[72px] flex-wrap gap-2 py-2
      bg-white border-b border-gray-200
      flex items-center justify-between px-3 lg:px-6"
    >
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-5">
        <h1 className="hidden lg:block text-lg font-medium text-gray-800">
          {t('crowdSolutions')}
        </h1>

        <div className="h-7 w-px bg-gray-300 hidden lg:block" />

        <SiteSelector
          sites={sites}
          selectedSiteId={selectedSiteId}
          onSiteChange={onSiteChange}
          loading={loading}
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 lg:gap-5 ms-auto">


        {/* Language selector */}
        <div
          dir="ltr"
          className="flex items-center gap-1 rounded-full
          border border-gray-200 p-1"
        >
          <button
            type="button"
            onClick={() => changeLanguage('en')}
            aria-label="English"
            aria-pressed={!isArabic}
            className={`w-9 h-9 rounded-full text-sm
            font-medium transition-colors ${
              !isArabic
                ? 'bg-[#009596] text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            En
          </button>

          <button
            type="button"
            onClick={() => changeLanguage('ar')}
            aria-label="العربية"
            aria-pressed={isArabic}
            className={`w-9 h-9 rounded-full text-sm
            font-medium transition-colors ${
              isArabic
                ? 'bg-[#009596] text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            ع
          </button>
        </div>

        {/* Notifications */}
        <div
          className="relative"
          ref={notificationRef}
        >
          <button
            type="button"
            onClick={() => {
              setShowNotifications((previous) => !previous)
              setShowProfile(false)
            }}
            aria-label={`${t('notifications')}, ${unreadCount} ${t('unread')}`}
            aria-expanded={showNotifications}
            className="relative p-2 rounded-full
            hover:bg-gray-100 transition-colors"
          >
            <Bell size={23} className="text-gray-700" />

            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -end-1
                min-w-[19px] h-[19px] px-1
                bg-red-500 text-white rounded-full
                text-[10px] font-medium
                flex items-center justify-center"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="fixed end-3 top-28 sm:absolute sm:end-0 sm:top-12
              w-[380px] max-w-[90vw]
              bg-white border border-gray-200
              rounded-lg shadow-xl overflow-hidden"
            >
              {/* Notification heading */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="font-medium text-gray-900">
                    {t('notifications')}
                  </h2>

                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    aria-label={t('closeNotifications')}
                    className="text-gray-400 hover:text-gray-700"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        connected
                          ? 'bg-green-500'
                          : 'bg-red-500'
                      }`}
                    />

                    {connected
                      ? t('liveAlertsActive')
                      : t('disconnected')}
                  </div>

                  <button
                    type="button"
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                    className="flex items-center gap-1
                    text-xs text-[#009596]
                    hover:underline disabled:opacity-40"
                  >
                    <CheckCheck size={15} />
                    {t('markAllAsRead')}
                  </button>
                </div>
              </div>

              {/* Notification list */}
              <div className="max-h-[440px] overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-10 text-center text-gray-500">
                    <Bell
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="text-sm">
                      {t('noNotifications')}
                    </p>

                    <p className="text-xs mt-2">
                      {t('newAlertsMessage')}
                    </p>
                  </div>
                ) : (
                  alerts.map((alert) => {
                    const isUnread =
                      !readIds.has(alert.eventId)

                    const site = sites.find(
                      (item) => item.siteId === alert.siteId
                    )

                    return (
                      <button
                        type="button"
                        key={alert.eventId}
                        onClick={() =>
                          markAsRead(alert.eventId)
                        }
                        className={`w-full text-start p-4
                        border-b border-gray-100
                        hover:bg-gray-50 transition-colors ${
                          isUnread ? 'bg-teal-50/50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2 rounded-lg
                            ${severityStyle(alert.severity)}`}
                          >
                            <AlertTriangle size={18} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium text-gray-900">
                                {alert.personName}
                              </p>

                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-[#009596] shrink-0" />
                              )}
                            </div>

                            <p className="text-xs text-gray-600 mt-1">
                              {alert.direction.toLowerCase() === 'zone-exit' ? t('zoneExit')
                                : alert.direction.toLowerCase() === 'zone-entry' ? t('zoneEntry')
                                : alert.direction.replace(/-/g, ' ')}
                              {' · '}
                              {alert.zoneName}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {alert.siteName}
                            </p>

                            <div className="flex items-center justify-between mt-3 gap-2">
                              <span
                                className={`text-[10px]
                                uppercase font-medium
                                px-2 py-1 rounded-full
                                ${severityStyle(alert.severity)}`}
                              >
                                {t(alert.severity.toLowerCase(), {
                                  defaultValue: alert.severity,
                                })}
                              </span>

                              <span className="text-[10px] text-gray-400">
                                {new Date(alert.ts).toLocaleString(
                                  isArabic ? 'ar-SA-u-ca-gregory' : 'en-GB',
                                  {
                                    timeZone: site?.timezone,
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    )
                  })
                )}
              </div>

              {/* Notification footer */}
              <div className="p-3 text-center text-xs text-gray-500 bg-gray-50">
                {alerts.length} {t('recentNotifications')}
                {' · '}
                {unreadCount} 	{t('unread')}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfile((previous) => !previous)
              setShowNotifications(false)
            }}
            aria-label={t('profile')}
            aria-expanded={showProfile}
            className="w-9 h-9 rounded-full bg-gray-100
            flex items-center justify-center
            hover:bg-gray-200 transition-colors"
          >
            <UserRound size={20} className="text-gray-600" />
          </button>

          {showProfile && (
            <div
              className="absolute end-0 top-12 w-64 max-w-[90vw]
              bg-white border border-gray-200
              rounded-lg shadow-xl overflow-hidden"
            >
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-full
                    bg-teal-50 text-[#009596]
                    flex items-center justify-center"
                  >
                    <UserRound size={23} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      	{t('myAccount')}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {t('authenticatedUser')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3
                  px-3 py-3 rounded-md text-sm text-red-600
                  hover:bg-red-50 transition-colors"
                >
                  <LogOut size={18} />
                  	{t('logout')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
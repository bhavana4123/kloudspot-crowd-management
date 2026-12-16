import { useTranslation } from 'react-i18next'
import type { Site } from '../types/site'

interface SiteSelectorProps {
  sites: Site[]
  selectedSiteId: string
  onSiteChange: (siteId: string) => void
  loading: boolean
}

export default function SiteSelector({
  sites,
  selectedSiteId,
  onSiteChange,
  loading,
}: SiteSelectorProps) {
  const { t } = useTranslation()

  return (
    <div
      className="flex items-center gap-2
      rounded-lg border border-gray-300
      bg-white px-3 py-2 min-w-0"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />

        <circle
          cx="12"
          cy="10"
          r="2.5"
        />
      </svg>

      <select
        value={selectedSiteId}
        onChange={(event) =>
          onSiteChange(event.target.value)
        }
        disabled={loading || sites.length === 0}
        aria-label={t('selectSite')}
        className="bg-transparent text-sm
        outline-none cursor-pointer min-w-0
        max-w-[180px] text-start
        disabled:cursor-not-allowed
        disabled:opacity-60"
      >
        {loading && (
          <option value="">
            {t('loadingSites')}
          </option>
        )}

        {!loading && sites.length === 0 && (
          <option value="">
            {t('noSitesAvailable')}
          </option>
        )}

        {!loading &&
          sites.length > 0 &&
          !selectedSiteId && (
            <option value="" disabled>
              {t('selectSite')}
            </option>
          )}

        {sites.map((site) => (
          <option
            key={site.siteId}
            value={site.siteId}
          >
            {site.name}
          </option>
        ))}
      </select>
    </div>
  )
}
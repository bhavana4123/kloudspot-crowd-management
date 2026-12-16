import { useTranslation } from 'react-i18next'
import { useState, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'

import {
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react'

import DateFilter from '../components/DateFilter'
import { useCrowdEntries } from '../hooks/useCrowdEntries'
import { getDateRange } from '../utils/dateRange'

import type { TFunction } from 'i18next'
import type { DateRange } from '../utils/dateRange'
import type { DashboardContext } from '../components/layout/DashboardLayout'

function formatDwellTime(
  minutes: number | null,
  t: TFunction,
  locale: string
) {
  if (
    minutes == null ||
    minutes < 0 ||
    !Number.isFinite(minutes)
  ) {
    return '—'
  }

  const totalSeconds = Math.round(minutes * 60)

  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60

  return t('duration', {
    minutes: mins.toLocaleString(locale),
    seconds: secs.toLocaleString(locale, {
      minimumIntegerDigits: 2,
    }),
  })
}

function getSeverityStyle(severity: string) {
  switch (severity?.toLowerCase()) {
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

export default function CrowdEntries() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.resolvedLanguage === 'ar'

  const locale = isArabic
    ? 'ar-SA-u-ca-gregory'
    : 'en-GB'

  const formatNumber = (value: number) =>
    value.toLocaleString(locale)

  const { selectedSite } =
    useOutletContext<DashboardContext>()

  const [dateRange, setDateRange] =
    useState<DateRange>('today')

  const [pagination, setPagination] = useState({
    key: '',
    page: 1,
  })

  const [pageSize, setPageSize] = useState(50)
  const [search, setSearch] = useState('')
  const [zoneFilter, setZoneFilter] = useState('')

  // Calculate date range using the selected site's timezone
  const { fromUtc, toUtc } = useMemo(
    () =>
      getDateRange(
        dateRange,
        selectedSite?.timezone ?? 'UTC'
      ),
    [dateRange, selectedSite?.timezone]
  )

  // Reset pagination when site, date or page size changes
  const paginationKey =
    `${selectedSite?.siteId}-${dateRange}-${pageSize}`

  if (pagination.key !== paginationKey) {
    setPagination({
      key: paginationKey,
      page: 1,
    })

    setZoneFilter('')
  }

  const pageNumber =
    pagination.key === paginationKey
      ? pagination.page
      : 1

  function changePage(page: number) {
    setPagination({
      key: paginationKey,
      page,
    })
  }

  // Fetch crowd entry records
  const {
    records,
    totalRecords,
    totalPages,
    loading,
    error,
    retry,
  } = useCrowdEntries(
    selectedSite?.siteId ?? '',
    fromUtc,
    toUtc,
    pageNumber,
    pageSize
  )

  // Available zones
  const zones = selectedSite?.zones ?? []

  const activeZone = zones.some(
    (zone) => zone.zoneId === zoneFilter
  )
    ? zoneFilter
    : ''

  // Search and filter current page
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()

    return records.filter((record) => {
      const matchesSearch =
        !query ||
        record.personName
          ?.toLowerCase()
          .includes(query) ||
        record.personId
          ?.toLowerCase()
          .includes(query) ||
        record.zoneName
          ?.toLowerCase()
          .includes(query)

      const matchesZone =
        !activeZone ||
        record.zoneId === activeZone

      return matchesSearch && matchesZone
    })
  }, [records, search, activeZone])

  const tableHeadings = [
    'visitorName',
    'zone',
    'severity',
    'entryTime',
    'exitTime',
    'dwellTime',
  ]

  return (
    <div className="space-y-6 min-w-0">

      {/* Page heading */}
      <div
        className="flex flex-col sm:flex-row
        sm:items-center justify-between gap-3"
      >
        <h1 className="text-xl font-medium text-gray-900">
          {t('crowdEntries')}
        </h1>

        <DateFilter
          value={dateRange}
          onChange={setDateRange}
        />
      </div>

      {/* Crowd entries card */}
      <div
        className="bg-white rounded-lg
        border border-gray-100 min-w-0"
      >

        {/* Table filters */}
        <div
          className="flex flex-wrap items-center
          justify-between gap-4 p-4 sm:p-5"
        >
          <div>
            <h2 className="font-medium text-gray-900">
              {t('entryExitRecords')}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {formatNumber(totalRecords)}
              {' '}
              {t('totalRecords')}
            </p>
          </div>

          {/* Search and zone controls */}
          <div
            className="flex flex-col sm:flex-row
            flex-wrap gap-3 w-full sm:w-auto min-w-0"
          >

            {/* Search input */}
            <div
              className="flex items-center gap-2
              border border-gray-200 rounded-md
              px-3 py-2 min-w-0"
            >
              <Search
                size={17}
                aria-hidden="true"
                className="text-gray-400 shrink-0"
              />

              <input
                type="search"
                aria-label={t('searchCurrentPage')}
                placeholder={t('searchCurrentPage')}
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="text-sm outline-none
                bg-transparent min-w-0 w-full
                sm:w-44 text-start"
              />
            </div>

            {/* Zone filter */}
            <select
              aria-label={t('zoneFilter')}
              value={activeZone}
              onChange={(e) =>
                setZoneFilter(e.target.value)
              }
              className="w-full sm:w-auto max-w-full
              border border-gray-200 rounded-md
              px-3 py-2 text-sm bg-white text-start"
            >
              <option value="">
                {t('allZones')}
              </option>

              {zones.map((zone) => (
                <option
                  key={zone.zoneId}
                  value={zone.zoneId}
                >
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter information */}
        {(search.trim() || activeZone) && (
          <p className="px-4 sm:px-5 pb-4 text-xs text-gray-500">
            {t('filterNote')}
          </p>
        )}

        {/* Scrollable records table */}
        <div className="w-full overflow-x-auto">
          <table
            aria-label={t('entryExitRecords')}
            aria-busy={loading}
            className="w-full min-w-[760px] text-sm"
          >

            {/* Table headings */}
            <thead
              className="bg-gray-50 text-gray-700
              border-y border-gray-100"
            >
              <tr>
                {tableHeadings.map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-5 py-4 font-medium
                    whitespace-nowrap text-start"
                  >
                    {t(heading)}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Table records */}
            <tbody className="divide-y divide-gray-100">

              {/* Loading state */}
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center p-12
                    text-[#009596]"
                  >
                    <span role="status">
                      {t('loading')}
                    </span>
                  </td>
                </tr>

              /* Error state */
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center p-12
                    text-gray-500"
                  >
                    <div role="alert">
                      {t('recordsError')}

                      <button
                        type="button"
                        className="ms-2 underline
                        font-medium text-[#009596]"
                        onClick={() => retry()}
                      >
                        {t('retry')}
                      </button>
                    </div>
                  </td>
                </tr>

              /* Empty state */
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center p-12
                    text-gray-400"
                  >
                    {!selectedSite
                      ? t('selectSite')
                      : t('noRecords')}
                  </td>
                </tr>

              /* Crowd records */
              ) : (
                filteredRecords.map((record, index) => (
                  <tr
                    key={`${record.personId}-${record.zoneId}-${record.entryUtc}-${index}`}
                    className="hover:bg-gray-50
                    transition-colors"
                  >

                    {/* Visitor name */}
                    <td
                      className="px-5 py-4 font-medium
                      text-gray-800 whitespace-nowrap
                      text-start"
                    >
                      <bdi>
                        {record.personName || '—'}
                      </bdi>
                    </td>

                    {/* Zone name */}
                    <td
                      className="px-5 py-4 text-gray-600
                      whitespace-nowrap text-start"
                    >
                      <bdi>
                        {record.zoneName || '—'}
                      </bdi>
                    </td>

                    {/* Severity */}
                    <td className="px-5 py-4 text-start">
                      <span
                        className={`inline-flex px-3 py-1
                        rounded-full text-xs font-medium
                        capitalize
                        ${getSeverityStyle(record.severity)}`}
                      >
                        {record.severity
                          ? t(
                              record.severity.toLowerCase(),
                              {
                                defaultValue:
                                  record.severity,
                              }
                            )
                          : t('unknown')}
                      </span>
                    </td>

                    {/* Entry time */}
                    <td
                      className="px-5 py-4 text-gray-600
                      whitespace-nowrap text-start"
                    >
                      <bdi dir="ltr">
                        {record.entryLocal || '—'}
                      </bdi>
                    </td>

                    {/* Exit time */}
                    <td
                      className="px-5 py-4 text-gray-600
                      whitespace-nowrap text-start"
                    >
                      <bdi dir="ltr">
                        {record.exitLocal || '—'}
                      </bdi>
                    </td>

                    {/* Dwell time */}
                    <td
                      className="px-5 py-4 text-gray-600
                      whitespace-nowrap text-start"
                    >
                      {formatDwellTime(
                        record.dwellMinutes,
                        t,
                        locale
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          className="flex flex-col sm:flex-row
          sm:items-center justify-between gap-4
          p-4 sm:p-5 border-t border-gray-100"
        >

          {/* Rows per page */}
          <div
            className="flex flex-wrap items-center
            gap-3 text-sm text-gray-600"
          >
            <span>
              {t('rowsPerPage')}
            </span>

            <select
              aria-label={t('rowsPerPage')}
              value={pageSize}
              onChange={(e) =>
                setPageSize(Number(e.target.value))
              }
              className="max-w-full border
              border-gray-200 rounded-md
              px-2 py-1 bg-white"
            >
              <option value={10}>
                {formatNumber(10)}
              </option>

              <option value={25}>
                {formatNumber(25)}
              </option>

              <option value={50}>
                {formatNumber(50)}
              </option>
            </select>
          </div>

          {/* Page navigation */}
          <div
            className="flex flex-wrap items-center
            justify-between sm:justify-end gap-3"
          >
            <span className="text-sm text-gray-500">
              {t('page')}
              {' '}
              {formatNumber(
                totalPages ? pageNumber : 0
              )}
              {' '}
              {t('of')}
              {' '}
              {formatNumber(totalPages)}
            </span>

            <div className="flex items-center gap-2">

              {/* Previous page */}
              <button
                type="button"
                aria-label={t('previousPage')}
                disabled={
                  pageNumber <= 1 ||
                  loading ||
                  !!error
                }
                onClick={() =>
                  changePage(pageNumber - 1)
                }
                className="p-2 border border-gray-200
                rounded-md hover:bg-gray-50
                disabled:opacity-40
                disabled:cursor-not-allowed"
              >
                <ChevronLeft
                  size={18}
                  aria-hidden="true"
                  className="rtl:rotate-180"
                />
              </button>

              {/* Next page */}
              <button
                type="button"
                aria-label={t('nextPage')}
                disabled={
                  pageNumber >= totalPages ||
                  loading ||
                  !!error
                }
                onClick={() =>
                  changePage(pageNumber + 1)
                }
                className="p-2 border border-gray-200
                rounded-md hover:bg-gray-50
                disabled:opacity-40
                disabled:cursor-not-allowed"
              >
                <ChevronRight
                  size={18}
                  aria-hidden="true"
                  className="rtl:rotate-180"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
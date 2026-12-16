import { useTranslation } from 'react-i18next'
import { useState, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

import DateFilter from '../components/DateFilter'
import { useAnalytics } from '../hooks/useAnalytics'
import { getDateRange } from '../utils/dateRange'

import type { DateRange } from '../utils/dateRange'
import type { DashboardContext } from '../components/layout/DashboardLayout'

const COLORS = ['#7DAFAF', '#B1DEDE']

function formatDwellTime(minutes: number) {
  const totalSeconds = Math.round(minutes * 60)

  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60

  return {
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  }
}

function formatTime(local: string) {
  return local.split(/[ T]/)[1]?.slice(0, 5) ?? local
}

export default function Overview() {
  const { t, i18n } = useTranslation()

  const isArabic = i18n.resolvedLanguage === 'ar'

  const locale = isArabic
    ? 'ar-SA-u-ca-gregory'
    : 'en-GB'

  const formatNumber = (value: number) =>
    value.toLocaleString(locale)

  const formatPercentage = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: 'percent',
      maximumFractionDigits: 0,
    }).format(value / 100)

  const { selectedSite, socket } =
    useOutletContext<DashboardContext>()

  const [dateRange, setDateRange] =
    useState<DateRange>('today')

  const { fromUtc, toUtc } = useMemo(
    () =>
      getDateRange(
        dateRange,
        selectedSite?.timezone ?? 'UTC'
      ),
    [dateRange, selectedSite?.timezone]
  )

  const {
    footfall,
    dwell,
    occupancy,
    demographics,
    loading,
    error,
    retry,
  } = useAnalytics(
    selectedSite?.siteId ?? '',
    fromUtc,
    toUtc
  )

  // Occupancy chart data
  const occupancyData = useMemo(
    () =>
      (occupancy?.buckets ?? [])
        .filter((bucket) => bucket.utc <= Date.now())
        .map((bucket) => ({
          time:
            dateRange === 'last7days'
              ? bucket.local.slice(5, 10) +
                ' ' +
                formatTime(bucket.local)
              : formatTime(bucket.local),

          date: bucket.local,
          occupancy: bucket.avg,
        })),
    [occupancy, dateRange]
  )

  // Demographics chart data
  const demographicsData = useMemo(
    () =>
      (demographics?.buckets ?? [])
        .filter((bucket) => bucket.utc <= Date.now())
        .map((bucket) => ({
          time:
            dateRange === 'last7days'
              ? bucket.local.slice(5, 10) +
                ' ' +
                formatTime(bucket.local)
              : formatTime(bucket.local),

          date: bucket.local,
          male: bucket.male,
          female: bucket.female,
        })),
    [demographics, dateRange]
  )

  const totalMale = demographicsData.reduce(
    (sum, bucket) => sum + bucket.male,
    0
  )

  const totalFemale = demographicsData.reduce(
    (sum, bucket) => sum + bucket.female,
    0
  )

  const totalCrowd = totalMale + totalFemale

  const malePercentage = totalCrowd
    ? Math.round((totalMale / totalCrowd) * 100)
    : 0

  const femalePercentage = totalCrowd
    ? 100 - malePercentage
    : 0

  const pieData = [
    {
      name: t('male'),
      value: totalMale,
    },
    {
      name: t('female'),
      value: totalFemale,
    },
  ]

  // Live occupancy
  const {
    connected,
    occupancyBySite,
    error: socketError,
  } = socket

  const currentOccupancy =
    connected && selectedSite
      ? occupancyBySite[selectedSite.siteId]
      : undefined

  // Dashboard metric cards
  const metrics = [
    {
      id: 'liveOccupancy',

      title: t('liveOccupancy'),

      value: currentOccupancy
        ? formatNumber(currentOccupancy.siteOccupancy)
        : '—',

      description: !connected
        ? t('liveConnectionUnavailable')
        : currentOccupancy
          ? t('peopleCurrentlyOnSite')
          : t('waitingForLiveData'),
    },
    {
      id: 'footfall',

      title:
        dateRange === 'today'
          ? t('todaysFootfall')
          : t('totalFootfall'),

      value: footfall
        ? formatNumber(footfall.footfall)
        : '—',

      description: t('totalRecordedEntries'),
    },
    {
      id: 'dwellTime',

      title: t('avgDwellTime'),

      value: dwell
        ? t(
            'durationFormat',
            formatDwellTime(dwell.avgDwellMinutes)
          )
        : '—',

      description: dwell
        ? t('dwellRecords', {
            count: dwell.dwellRecords,
            formattedCount: formatNumber(
              dwell.dwellRecords
            ),
          })
        : t('averageVisitDuration'),
    },
  ]

  return (
    <div className="space-y-6 min-w-0">

      {/* Page heading */}
      <div
        className="flex flex-col sm:flex-row
        sm:items-center justify-between gap-3"
      >
        <h1 className="text-xl font-medium text-gray-900">
          {t('overview')}
        </h1>

        <DateFilter
          value={dateRange}
          onChange={setDateRange}
        />
      </div>

      {/* Loading state */}
      {loading && (
        <div
          role="status"
          className="text-sm text-[#009596]"
        >
          {t('loadingAnalytics')}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="bg-red-50 text-red-600
          p-4 rounded-lg text-sm"
        >
          {t('analyticsError')}

          <button
            type="button"
            className="ms-2 underline font-medium"
            onClick={() => retry()}
          >
            {t('retry')}
          </button>
        </div>
      )}

      {/* Live connection status */}
      <div
        role="status"
        className="flex items-center gap-2 text-sm"
      >
        <span
          aria-hidden="true"
          className={`w-2.5 h-2.5 shrink-0 rounded-full ${
            connected
              ? 'bg-green-500'
              : 'bg-red-500'
          }`}
        />

        <span>
          {connected
            ? t('liveConnectionActive')
            : socketError
              ? t('liveConnectionUnavailable')
              : t('connectingToLiveServer')}
        </span>
      </div>

      {/* Occupancy section */}
      <section className="space-y-4 min-w-0">
        <h2 className="text-lg font-medium">
          {t('occupancy')}
        </h2>

        {/* Metric cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {metrics.map((metric) => (
            <div
              key={metric.id}
              className="bg-white rounded-lg
              p-4 sm:p-5 border border-gray-100
              min-w-0"
            >
              <h3 className="text-sm font-medium text-gray-800">
                {metric.title}
              </h3>

              <p
                className="text-2xl xl:text-3xl
                font-semibold mt-3 break-words"
              >
                {metric.value}
              </p>

              <p className="text-xs text-gray-500 mt-3">
                {metric.description}
              </p>
            </div>
          ))}
        </div>

        {/* Overall occupancy chart */}
        <div
          className="bg-white rounded-lg
          p-3 sm:p-5 min-w-0"
        >
          <h3 className="font-medium mb-6">
            {t('overallOccupancy')}
          </h3>

          {occupancyData.length === 0 ? (
            <div
              className="h-[300px] flex items-center
              justify-center text-sm text-gray-500"
            >
              {loading
                ? t('loadingAnalytics')
                : t('noData')}
            </div>
          ) : (
            <div
              dir="ltr"
              className="h-[300px] w-full min-w-0"
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart
                  data={occupancyData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 5,
                    bottom: 20,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="occupancyGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#7DAFAF"
                        stopOpacity={0.35}
                      />

                      <stop
                        offset="100%"
                        stopColor="#7DAFAF"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#EEEEEE"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    minTickGap={25}
                    label={{
                      value: t('time'),
                      position: 'insideBottom',
                      offset: -12,
                    }}
                  />

                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    tickFormatter={(value) =>
                      formatNumber(Number(value))
                    }
                    label={{
                      value: t('count'),
                      angle: -90,
                      position: 'insideLeft',
                    }}
                  />

                  <Tooltip
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.date ?? ''
                    }
                    contentStyle={{
                      direction: isArabic ? 'rtl' : 'ltr',
                      textAlign: isArabic ? 'right' : 'left',
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="occupancy"
                    name={t('averageOccupancy')}
                    stroke="#7DAFAF"
                    strokeWidth={2}
                    fill="url(#occupancyGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Demographics section */}
      <section className="space-y-4 min-w-0">
        <h2 className="text-lg font-medium">
          {t('demographics')}
        </h2>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

          {/* Demographics donut chart */}
          <div
            className="bg-white rounded-lg
            p-3 sm:p-5 min-w-0"
          >
            <h3 className="font-medium">
              {t('chartOfDemographics')}
            </h3>

            <div className="relative h-[240px]">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={
                      totalCrowd > 0
                        ? pieData
                        : [
                            {
                              name: t('noData'),
                              value: 1,
                            },
                          ]
                    }
                    dataKey="value"
                    nameKey="name"
                    innerRadius="62%"
                    outerRadius="85%"
                    paddingAngle={
                      totalCrowd > 0 ? 4 : 0
                    }
                    cornerRadius={6}
                    stroke="none"
                  >
                    {totalCrowd > 0
                      ? pieData.map((_, index) => (
                          <Cell
                            key={index}
                            fill={COLORS[index]}
                          />
                        ))
                      : <Cell fill="#E5E7EB" />}
                  </Pie>

                  {totalCrowd > 0 && (
                    <Tooltip
                      contentStyle={{
                        direction: isArabic
                          ? 'rtl'
                          : 'ltr',
                      }}
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>

              {/* Donut center */}
              <div
                className="absolute inset-0 flex flex-col
                items-center justify-center
                pointer-events-none"
              >
                <span className="text-sm text-gray-600 text-center">
                  {t('totalCrowd')}
                </span>

                <span className="text-xl font-semibold">
                  {formatNumber(totalCrowd)}
                </span>
              </div>
            </div>

            {/* Demographics percentages */}
            <div className="space-y-3 px-2 sm:px-4">
              <div className="flex items-center gap-3">
                <span
                  className="w-3 h-3 shrink-0
                  rounded-full bg-[#7DAFAF]"
                />

                <span className="text-sm">
                  {formatPercentage(malePercentage)}
                  {' '}
                  {t('male')}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className="w-3 h-3 shrink-0
                  rounded-full bg-[#B1DEDE]"
                />

                <span className="text-sm">
                  {formatPercentage(femalePercentage)}
                  {' '}
                  {t('female')}
                </span>
              </div>
            </div>
          </div>

          {/* Demographics timeline chart */}
          <div
            className="bg-white rounded-lg
            p-3 sm:p-5 xl:col-span-2 min-w-0"
          >
            <h3 className="font-medium mb-5">
              {t('demographicsAnalysis')}
            </h3>

            {demographicsData.length === 0 ? (
              <div
                className="h-[300px] flex items-center
                justify-center text-sm text-gray-500"
              >
                {loading
                  ? t('loadingAnalytics')
                  : t('noData')}
              </div>
            ) : (
              <div
                dir="ltr"
                className="h-[300px] w-full min-w-0"
              >
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <AreaChart
                    data={demographicsData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 0,
                      bottom: 20,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="maleGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#7DAFAF"
                          stopOpacity={0.3}
                        />

                        <stop
                          offset="100%"
                          stopColor="#7DAFAF"
                          stopOpacity={0}
                        />
                      </linearGradient>

                      <linearGradient
                        id="femaleGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#B1DEDE"
                          stopOpacity={0.4}
                        />

                        <stop
                          offset="100%"
                          stopColor="#B1DEDE"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="4 4"
                      stroke="#EEEEEE"
                    />

                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      minTickGap={25}
                      label={{
                        value: t('time'),
                        position: 'insideBottom',
                        offset: -12,
                      }}
                    />

                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      tickFormatter={(value) =>
                        formatNumber(Number(value))
                      }
                      label={{
                        value: t('count'),
                        angle: -90,
                        position: 'insideLeft',
                      }}
                    />

                    <Tooltip
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.date ?? ''
                      }
                      contentStyle={{
                        direction: isArabic
                          ? 'rtl'
                          : 'ltr',
                        textAlign: isArabic
                          ? 'right'
                          : 'left',
                      }}
                    />

                    <Legend
                      verticalAlign="top"
                      align={isArabic ? 'left' : 'right'}
                      iconType="circle"
                    />

                    <Area
                      type="monotone"
                      dataKey="male"
                      name={t('male')}
                      stroke="#7DAFAF"
                      strokeWidth={2}
                      fill="url(#maleGradient)"
                    />

                    <Area
                      type="monotone"
                      dataKey="female"
                      name={t('female')}
                      stroke="#B1DEDE"
                      strokeWidth={2}
                      fill="url(#femaleGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
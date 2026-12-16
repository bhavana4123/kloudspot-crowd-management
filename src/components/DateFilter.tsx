import { useTranslation } from 'react-i18next'
import type { DateRange } from '../utils/dateRange'

interface DateFilterProps {
  value: DateRange
  onChange: (value: DateRange) => void
}

export default function DateFilter({
  value,
  onChange,
}: DateFilterProps) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center gap-3 rounded
      border border-gray-300 bg-white px-4 py-3
      w-full sm:w-auto sm:min-w-[200px]">

      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>

      <select
        aria-label={t('dateRange')}
        value={value}
        onChange={(e) =>
          onChange(e.target.value as DateRange)
        }
        className="w-full bg-transparent outline-none
        cursor-pointer text-start"
      >
        <option value="today">
          {t('today')}
        </option>

        <option value="yesterday">
          {t('yesterday')}
        </option>

        <option value="last7days">
          {t('last7Days')}
        </option>
      </select>
    </div>
  )
}
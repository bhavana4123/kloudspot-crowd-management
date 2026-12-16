import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export type DateRange = "today" | "yesterday" | "last7days";

export function getDateRange(
  range: DateRange,
  timezone: string
) {
  const now = new Date();

  const today = formatInTimeZone(
    now,
    timezone,
    "yyyy-MM-dd"
  );

  const startDate = new Date(`${today}T00:00:00Z`);

  if (range === "yesterday") {
    startDate.setUTCDate(startDate.getUTCDate() - 1);
  }

  if (range === "last7days") {
    startDate.setUTCDate(startDate.getUTCDate() - 6);
  }

  const start = startDate.toISOString().slice(0, 10);

  const fromUtc = fromZonedTime(
    `${start}T00:00:00`,
    timezone
  ).getTime();

  const endDate = new Date(`${today}T00:00:00Z`);

  if (range !== "yesterday") {
    endDate.setUTCDate(endDate.getUTCDate() + 1);
  }

  const end = endDate.toISOString().slice(0, 10);

  const toUtc = fromZonedTime(
    `${end}T00:00:00`,
    timezone
  ).getTime();

  return { fromUtc, toUtc };
}
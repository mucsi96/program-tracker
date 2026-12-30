const MS_PER_DAY = 24 * 60 * 60 * 1000

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

/**
 * How long ago something was submitted or sent, in calendar days of the browser's
 * time zone: "today", "yesterday", "3 days ago", "last week", "2 months ago".
 * A month counts as 30 days and a year as 365.
 */
export function submissionDay(submittedAt: Date, now: Date): string {
  // Never negative: the browser's clock can be behind the server's.
  const days = Math.max(0, calendarDay(now) - calendarDay(submittedAt))
  if (days < 7) return ago(days, "day")
  if (days < 30) return ago(days / 7, "week")
  if (days < 365) return ago(days / 30, "month")
  return ago(days / 365, "year")
}

function ago(count: number, unit: Intl.RelativeTimeFormatUnit): string {
  return relativeTime.format(-Math.floor(count), unit)
}

/**
 * The number of the local calendar day. It is counted in UTC, where every day
 * has 24 hours, so daylight saving time cannot shift it.
 */
function calendarDay(date: Date): number {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
  )
}

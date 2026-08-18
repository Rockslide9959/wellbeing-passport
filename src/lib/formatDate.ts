const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

/** Formats a Date in the viewer's local timezone, e.g. "12 Jun 2026, 14:30". */
export function formatDateTime(date: Date): string {
  return dateTimeFormatter.format(date)
}

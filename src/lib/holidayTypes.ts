/** One calendar day’s public holiday copy from Nager.Date (via `/api/holidays`). */
export interface HolidayEntry {
  /** Local or English display name for UI */
  label: string
  /** English `name` from Nager — used for emoji / keyword matching */
  nameEn: string
}

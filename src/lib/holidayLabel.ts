/**
 * Holiday names from APIs are often title-cased; in “til …” we want sentence-style lowercase.
 */
export function holidayLabelInCountdown(label: string): string {
  return label.trim().toLowerCase()
}

export const TERMS_VERSION = "2026-12-13-v2"

export const SIGNUP_NATIONALITIES = [
  "India", "United States", "Canada", "United Kingdom", "Australia", "New Zealand", "Singapore",
  "United Arab Emirates", "Japan", "Germany", "France", "Italy", "Spain", "Netherlands", "Ireland",
  "Switzerland", "Sweden", "Norway", "Denmark", "Finland", "Poland", "Portugal", "Brazil", "Mexico",
  "South Africa", "Nigeria", "Kenya", "Indonesia", "Malaysia", "Thailand", "Philippines", "Bangladesh",
  "Nepal", "Sri Lanka", "Pakistan", "Turkey",
] as const

const supportedNationalities = new Set<string>(SIGNUP_NATIONALITIES)

export function isSupportedSignupNationality(value: unknown): value is (typeof SIGNUP_NATIONALITIES)[number] {
  return typeof value === "string" && supportedNationalities.has(value.trim())
}

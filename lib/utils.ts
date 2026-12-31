import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Dates are stored as YYYY-MM-DD (or YYYY-MM, shown without a day), so format in UTC or they shift a day west of Greenwich.
export function formatDate(date: string, month: "long" | "short" = "long") {
  const day = date.length > "YYYY-MM".length ? "numeric" : undefined
  return new Date(date).toLocaleDateString("en-US", { month, day, year: "numeric", timeZone: "UTC" })
}

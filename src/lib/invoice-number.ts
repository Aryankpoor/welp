export function formatInvoiceNumber(id: number | string) {
  return `INV-${String(id).padStart(6, "0")}`
}

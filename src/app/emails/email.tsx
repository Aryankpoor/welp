import { Body, Container, Head, Html, Preview, Section, Text } from "@react-email/components"
import { formatInvoiceNumber } from "@/lib/invoice-number"

interface Item {
  id?: string
  name: string
  cost: number
  quantity: number
  price: number
}

interface Props {
  invoiceID: string
  items: Item[]
  amount: number
  issuerName: string
  accountInformation: string
  upiId?: string | null
  currency: string
  invoiceTitle?: string
  paymentUrl?: string | null
  paymentLinkExpiresAt?: Date | string | null
  dueDate?: string | null
  logoUrl?: string | null
}

const money = (value: number, currency: string) => `${currency}${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function EmailTemplate({ invoiceID, items, amount, issuerName, accountInformation, upiId, currency, invoiceTitle, paymentUrl, paymentLinkExpiresAt, dueDate, logoUrl }: Props) {
  const invoiceNumber = formatInvoiceNumber(invoiceID)
  const cell = { padding: "14px 12px", borderBottom: "1px solid #ededed", fontSize: "13px", lineHeight: "20px" }
  const headingCell = { ...cell, color: "#777777", fontSize: "10px", fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase" as const }

  return (
    <Html lang="en">
      <Head />
      <Preview>{invoiceNumber} from {issuerName}{invoiceTitle ? ` · ${invoiceTitle}` : ""}</Preview>
      <Body style={{ margin: 0, padding: "32px 12px", backgroundColor: "#f3f3f3", color: "#111111", fontFamily: "Arial, Helvetica, sans-serif" }}>
        <Container style={{ width: "100%", maxWidth: "620px", margin: "0 auto", backgroundColor: "#ffffff", border: "1px solid #e5e5e5" }}>
          <Section style={{ padding: "24px 32px", backgroundColor: "#080808", color: "#ffffff" }}>
            <table role="presentation" style={{ width: "100%", borderCollapse: "collapse" }}><tbody><tr>
              <td style={{ color: "#ffffff", fontSize: "20px", fontWeight: 600, letterSpacing: "-0.04em" }}>{logoUrl ? <img src={logoUrl} alt="Invoice issuer logo" width="100" style={{ display: "block", maxHeight: "48px", maxWidth: "100px", objectFit: "contain" }} /> : "welp."}</td>
              <td style={{ color: "#aaaaaa", textAlign: "right", fontSize: "10px", fontWeight: 600, letterSpacing: "0.16em" }}>INVOICE</td>
            </tr></tbody></table>
          </Section>

          <Section style={{ padding: "32px" }}>
            <Text style={{ margin: 0, color: "#777777", fontSize: "11px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase" }}>Invoice {invoiceNumber}</Text>
            <Text style={{ margin: "10px 0 0", color: "#111111", fontSize: "28px", lineHeight: "36px", fontWeight: 500, letterSpacing: "-0.035em" }}>{invoiceTitle || `Invoice from ${issuerName}`}</Text>
            <Text style={{ margin: "8px 0 0", color: "#666666", fontSize: "14px", lineHeight: "22px" }}>Prepared by {issuerName}</Text>
            {dueDate && <Text style={{ margin: "8px 0 0", color: "#666666", fontSize: "13px", lineHeight: "20px" }}>Due date: {new Date(`${dueDate}T00:00:00`).toLocaleDateString("en-IN", { dateStyle: "medium" })}</Text>}

            <table role="presentation" style={{ width: "100%", marginTop: "32px", borderCollapse: "collapse" }}>
              <thead><tr style={{ borderTop: "1px solid #e5e5e5", borderBottom: "1px solid #e5e5e5", textAlign: "left" }}>
                <th style={{ ...headingCell, textAlign: "left" }}>Description</th>
                <th style={{ ...headingCell, textAlign: "right", whiteSpace: "nowrap" }}>Unit cost</th>
                <th style={{ ...headingCell, textAlign: "right" }}>Qty</th>
                <th style={{ ...headingCell, textAlign: "right" }}>Amount</th>
              </tr></thead>
              <tbody>{items.map((item, index) => (
                <tr key={item.id || index}>
                  <td style={{ ...cell, color: "#222222", fontWeight: 500 }}>{item.name || "Item"}</td>
                  <td style={{ ...cell, color: "#555555", textAlign: "right", whiteSpace: "nowrap" }}>{money(item.cost, currency)}</td>
                  <td style={{ ...cell, color: "#555555", textAlign: "right" }}>{item.quantity}</td>
                  <td style={{ ...cell, color: "#222222", textAlign: "right", whiteSpace: "nowrap" }}>{money(item.price ?? item.cost * item.quantity, currency)}</td>
                </tr>
              ))}</tbody>
            </table>

            <table role="presentation" style={{ width: "100%", marginTop: "20px", borderCollapse: "collapse" }}><tbody><tr>
              <td style={{ padding: "16px 12px", color: "#555555", textAlign: "right", fontSize: "13px" }}>Total due</td>
              <td style={{ padding: "16px 12px", color: "#111111", textAlign: "right", fontSize: "22px", fontWeight: 600, whiteSpace: "nowrap" }}>{money(amount, currency)}</td>
            </tr></tbody></table>

            <Section style={{ marginTop: "20px", padding: "18px 20px", border: "1px solid #e5e5e5", backgroundColor: "#fafafa" }}>
              <Text style={{ margin: 0, color: "#777777", fontSize: "10px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase" }}>Payment information</Text>
              <Text style={{ margin: "10px 0 0", color: "#222222", fontSize: "13px", lineHeight: "21px", whiteSpace: "pre-wrap" }}>{accountInformation || "Please contact the invoice issuer for payment instructions."}</Text>
            </Section>
            {paymentUrl && <Section style={{ marginTop: "18px", padding: "20px", border: "1px solid #d9eee5", backgroundColor: "#f4fbf7" }}>
              <Text style={{ margin: 0, color: "#111111", fontSize: "15px", fontWeight: 600 }}>{upiId ? "Payment instructions and proof" : "Payment proof"}</Text>
              <Text style={{ margin: "8px 0 0", color: "#555555", fontSize: "13px", lineHeight: "20px" }}>{upiId ? "Open the secure payment page to view the payment instructions and QR code, or upload proof after paying. Confirm the payee and amount in your payment app." : "Open the secure payment page to upload proof after paying. The invoice sender will verify the transfer."}</Text>
              <table role="presentation" style={{ marginTop: "16px", borderCollapse: "collapse" }}><tbody><tr><td style={{ backgroundColor: "#111111", padding: "12px 18px" }}><a href={paymentUrl} style={{ color: "#ffffff", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>Open payment page</a></td></tr></tbody></table>
              {paymentLinkExpiresAt && <Text style={{ margin: "12px 0 0", color: "#666666", fontSize: "11px", lineHeight: "17px" }}>Suggested expiry: {new Date(paymentLinkExpiresAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}. The payment link remains usable after this date; please confirm late payments with the invoice sender.</Text>}
              <Text style={{ margin: "10px 0 0", color: "#666666", fontSize: "11px", lineHeight: "17px" }}>Welp does not receive or verify UPI payments. The invoice sender will check their account before marking this invoice paid.</Text>
            </Section>}
            <Text style={{ margin: "28px 0 0", color: "#888888", fontSize: "11px", lineHeight: "18px" }}>Please contact {issuerName} if you have any questions about this invoice.</Text>
          </Section>
          <Section style={{ padding: "16px 32px", borderTop: "1px solid #e5e5e5" }}><Text style={{ margin: 0, color: "#999999", fontSize: "10px" }}>Invoice {invoiceNumber} · Generated with Welp</Text></Section>
        </Container>
      </Body>
    </Html>
  )
}

import { Body, Container, Head, Html, Preview, Section, Text } from "@react-email/components";

export type GuestInvoiceItem = { name: string; unitPrice: number; quantity: number };
export type GuestInvoiceEmailProps = {
  invoiceNumber: string;
  senderName: string;
  senderEmail: string;
  recipientName: string;
  recipientAddress?: string;
  title: string;
  currency: string;
  items: GuestInvoiceItem[];
  total: number;
  dueDate?: string;
};

const money = (amount: number, currency: string) => `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function GuestInvoiceEmail({ invoiceNumber, senderName, senderEmail, recipientName, recipientAddress, title, currency, items, total, dueDate }: GuestInvoiceEmailProps) {
  const cell = { padding: "13px 10px", borderBottom: "1px solid #e8e8e8", fontSize: "13px", lineHeight: "19px" };
  return <Html lang="en"><Head /><Preview>{invoiceNumber} from {senderName}: {title}</Preview>
    <Body style={{ margin: 0, padding: "28px 12px", backgroundColor: "#f1f1ef", color: "#111111", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <Container style={{ width: "100%", maxWidth: "640px", margin: "0 auto", border: "1px solid #dededb", backgroundColor: "#ffffff" }}>
        <Section style={{ padding: "22px 30px", backgroundColor: "#080808", color: "#ffffff" }}><Text style={{ margin: 0, fontSize: "20px", fontWeight: 700 }}>welp.</Text></Section>
        <Section style={{ padding: "30px" }}>
          <Text style={{ margin: 0, color: "#777777", fontSize: "11px", fontWeight: 700, letterSpacing: "0.13em" }}>INVOICE {invoiceNumber}</Text>
          <Text style={{ margin: "12px 0 0", fontSize: "28px", lineHeight: "35px", fontWeight: 600 }}>{title}</Text>
          <Text style={{ margin: "8px 0 0", color: "#555555", fontSize: "14px", lineHeight: "22px" }}>Prepared by {senderName} · {senderEmail}</Text>
          <Text style={{ margin: "20px 0 0", fontSize: "13px", lineHeight: "20px" }}>For {recipientName}{recipientAddress ? ` · ${recipientAddress}` : ""}{dueDate ? ` · Due ${new Date(`${dueDate}T00:00:00`).toLocaleDateString("en-IN", { dateStyle: "medium" })}` : ""}</Text>
          <table role="presentation" style={{ width: "100%", marginTop: "25px", borderCollapse: "collapse" }}><thead><tr style={{ borderTop: "1px solid #e8e8e8", textAlign: "left", color: "#777777", fontSize: "10px", letterSpacing: "0.08em" }}><th style={cell}>ITEM</th><th style={{ ...cell, textAlign: "right" }}>UNIT COST</th><th style={{ ...cell, textAlign: "right" }}>QTY</th><th style={{ ...cell, textAlign: "right" }}>AMOUNT</th></tr></thead>
            <tbody>{items.map((item, index) => <tr key={`${item.name}-${index}`}><td style={{ ...cell, fontWeight: 600 }}>{item.name}</td><td style={{ ...cell, textAlign: "right", whiteSpace: "nowrap" }}>{money(item.unitPrice, currency)}</td><td style={{ ...cell, textAlign: "right" }}>{item.quantity}</td><td style={{ ...cell, textAlign: "right", whiteSpace: "nowrap" }}>{money(item.unitPrice * item.quantity, currency)}</td></tr>)}</tbody>
          </table>
          <table role="presentation" style={{ width: "100%", marginTop: "18px", borderCollapse: "collapse" }}><tbody><tr><td style={{ padding: "10px", textAlign: "right", color: "#555555", fontSize: "13px" }}>Total due</td><td style={{ padding: "10px", textAlign: "right", fontWeight: 700, fontSize: "21px", whiteSpace: "nowrap" }}>{money(total, currency)}</td></tr></tbody></table>
          <Section style={{ marginTop: "20px", padding: "16px", border: "1px solid #dddddd", backgroundColor: "#f7f7f5" }}><Text style={{ margin: 0, fontSize: "12px", lineHeight: "19px", color: "#555555" }}>This invoice was sent through Welp by {senderName} using {senderEmail} as the reply address. Welp does not save a guest invoice copy. If you did not expect this invoice, do not pay it; contact the sender using the address above.</Text></Section>
        </Section>
        <Section style={{ padding: "15px 30px", borderTop: "1px solid #e8e8e8" }}><Text style={{ margin: 0, color: "#888888", fontSize: "10px" }}>One-time invoice · Generated with Welp</Text></Section>
      </Container>
    </Body>
  </Html>;
}

import {
    Html,
    Body,
    Head,
    Heading,
    Hr,
    Container,
    Preview,
    Section,
    Text
  } from "@react-email/components";
  import { Tailwind } from "@react-email/tailwind";
  import { formatInvoiceNumber } from "@/lib/invoice-number";
  
  interface Props {
      invoiceID: string;
      items: Item[];
      amount: number;
      issuerName: string;
      accountNumber: string;
      currency: string;
  }
  
  interface Item {
      name: string;
      cost: number;
      quantity: number;
      price: number;
  }
  
  export default function EmailTemplate({
      invoiceID,
      items,
      amount,
      issuerName,
      accountNumber,
      currency,
  }: Props) {
      return (
          <Html>
              <Head />
              <Preview>Purchase Invoice from {issuerName}</Preview>
              <Tailwind>
                  <Body className="bg-white my-auto mx-auto font-sans">
                      <Container className="border border-solid border-[#eaeaea] rounded my-[40px] mx-auto p-[20px] w-[465px]">
                          <Section className="mt-[32px]">
                              <Heading as="h2" className="text-[#0ea5e9] text-[24px] font-normal text-center p-0 my-[30px] mx-0">
                                  Purchase Invoice from {issuerName}
                              </Heading>
                              <Text className="text-black text-[14px] leading-[24px]">
                                  Invoice No: {formatInvoiceNumber(invoiceID)}
                              </Text>
                              <Heading as="h3" className="text-black text-[18px] font-bold mt-[24px]">
                                  Payment Details:
                              </Heading>
                              <Text className="text-black text-[14px] leading-[24px]">
                                  Account Details: {issuerName}
                              </Text>
                              <Text className="text-black text-[14px] leading-[24px]">
                                  Account Number: {accountNumber}
                              </Text>
                              <Hr className="border border-solid border-[#eaeaea] my-[26px] mx-0 w-full" />
                              <Heading as="h3" className="text-black text-[18px] font-bold mt-[24px]">
                                  Invoice items
                              </Heading>
                              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                                <thead><tr style={{ borderBottom: "1px solid #e5e7eb", textAlign: "left", color: "#6b7280" }}><th style={{ padding: "10px 6px" }}>Item</th><th style={{ padding: "10px 6px", textAlign: "right" }}>Unit cost</th><th style={{ padding: "10px 6px", textAlign: "right" }}>Qty</th><th style={{ padding: "10px 6px", textAlign: "right" }}>Amount</th></tr></thead>
                                <tbody>{items.map((item, index) => <tr key={index} style={{ borderBottom: "1px solid #f0f0f0" }}><td style={{ padding: "12px 6px" }}>{item.name || "Item"}</td><td style={{ padding: "12px 6px", textAlign: "right" }}>{currency}{Number(item.cost).toFixed(2)}</td><td style={{ padding: "12px 6px", textAlign: "right" }}>{item.quantity}</td><td style={{ padding: "12px 6px", textAlign: "right" }}>{currency}{Number(item.price ?? item.cost * item.quantity).toFixed(2)}</td></tr>)}</tbody>
                              </table>
                              <Text className="text-black text-[16px] leading-[24px] text-right font-bold">
                                  Total due: {currency}{Number(amount).toFixed(2)}
                              </Text>
                          </Section>
                      </Container>
                  </Body>
              </Tailwind>
          </Html>
      );
  }

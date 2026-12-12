import Link from "next/link";
import { notFound } from "next/navigation";

const contactEmail = "aryankap.hatbox791@simplelogin.fr";

const documents = {
  terms: {
    title: "Terms of Service",
    updated: "13 December 2026",
    intro: "These Terms explain the conditions for using Welp. By creating an account or using the service, you agree to these Terms. If you do not agree, do not use Welp.",
    sections: [
      ["1. About Welp", <>Welp is an online workspace for creating, organizing, downloading, and emailing invoices and customer records. Welp is currently operated as a software service, not as a bank, payment processor, accounting firm, tax adviser, or legal adviser. The current version does not receive, hold, route, settle, or verify customer payments.</>],
      ["2. Who may use the service", <>You must be legally able to enter into these Terms and provide accurate account information. You are responsible for safeguarding your credentials and for activity performed through your account. Keep your email and account details current so we can send service and security notices.</>],
      ["3. Regional availability and currency", <>Invoice creation and email delivery are offered for users who need to invoice customers internationally, subject to applicable law and third-party service availability. UPI payment features are not currently available. If a manual UPI feature is introduced, it will be offered only to invoice creators whose saved business country is India, in INR, and only after they provide a UPI ID. A country inferred from an IP address may be used as a suggested default, but the saved country you select controls the feature. IP-based estimates can be wrong, including when using a VPN or traveling.</>],
      ["4. Your responsibilities", <>You are responsible for the accuracy, legality, tax treatment, numbering, and retention of invoices you create; for having permission to upload or use customer information; and for sending invoices only to recipients you are entitled to contact. Welp does not determine whether your invoice satisfies tax, accounting, consumer, or other requirements that apply to your business. Obtain professional advice for your circumstances.</>],
      ["5. Customer and financial information", <>Do not enter passwords, card numbers, UPI PINs, bank login credentials, or other authentication secrets into an invoice or attachment. Bank details and other financial information should be limited to what is necessary for your invoicing workflow. You must provide any notices and obtain any permissions required before adding another person's data to Welp.</>],
      ["6. Invoices, email, and payment claims", <>Welp provides tools to prepare and email invoices; it does not guarantee delivery, receipt, payment, or a particular tax result. An email sent or opened, a UPI link visit, a customer statement, or an uploaded proof does not itself establish that funds were received. If manual UPI is later enabled, the invoice creator must independently check their account and record payment status; Welp will not be the payment intermediary.</>],
      ["7. Uploaded content and acceptable use", <>You retain your rights in content you submit. You give Welp and its service providers permission to host, process, reproduce, and transmit that content only as needed to operate, secure, and support the service or comply with law. Do not use Welp to send unlawful, deceptive, abusive, fraudulent, or unauthorized content, or to interfere with the service or another person's rights.</>],
      ["8. Third-party services", <>Welp relies on providers for hosting, database, authentication, analytics, and email delivery. Their services have their own terms and availability. We describe relevant processing in the Privacy Notice. Welp cannot guarantee uninterrupted operation of a third-party service.</>],
      ["9. Availability and changes", <>We may update, suspend, or discontinue parts of the service for maintenance, security, legal, or operational reasons. We will make reasonable efforts to give notice of material changes when practicable. We may revise these Terms; the updated date will be shown here. Where law requires renewed consent, we will request it.</>],
      ["10. Account closure and data", <>You may stop using Welp and request account deletion using the available account controls or by emailing us. Deletion is subject to records that must be retained by applicable law, security logs, and data in backup systems until their scheduled expiry. Our Data Retention page explains the intended process and exceptions. We will not claim that a record is legally required to be retained unless the applicable requirement has been identified.</>],
      ["11. Disclaimers and liability", <>Welp is provided on an “as available” basis to the extent permitted by law. Nothing in these Terms excludes a consumer right or liability that cannot lawfully be excluded. To the extent permitted by applicable law, Welp is not responsible for losses caused by inaccurate information supplied by you, recipient actions, your tax or legal decisions, bank or UPI-provider decisions, or third-party outages.</>],
      ["12. Governing law and contact", <>These Terms are intended for a service operated from India. Applicable mandatory consumer and privacy protections continue to apply based on the relevant person's location and circumstances; these Terms do not displace rights that cannot legally be waived. For questions, requests, or complaints, email <a className="text-foreground underline underline-offset-4" href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>],
    ],
  },
  privacy: {
    title: "Privacy Notice",
    updated: "13 December 2026",
    intro: "This Notice explains what Welp processes, why, and how to contact us. It applies to account holders and to personal information about invoice recipients that users submit to Welp.",
    sections: [
      ["1. Roles and scope", <>Depending on the activity, Welp may determine how account, security, and service data is processed. An invoice creator chooses the customer information and invoice content they submit; the creator may have separate legal responsibilities for that information, while Welp processes it to provide the workspace. We will document processor terms where required. This description does not decide every legal role in every jurisdiction.</>],
      ["2. Information we process", <>Account information such as name, email address, authentication records, and session information; customer names, email addresses, and billing addresses entered by a creator; invoice titles, line items, amounts, and history; business and bank details a creator saves; and technical/security information such as IP address and device/browser details associated with sessions. If future features are enabled, this may also include a creator's selected business country, UPI ID, payment-link events, uploaded payment evidence, and AI-generated extraction or review results.</>],
      ["3. Purposes", <>We use information to provide accounts, authenticate users, create and retrieve customer records and invoices, deliver invoice emails requested by users, maintain security, troubleshoot and improve the service, respond to requests, and comply with legal obligations. IP-based country estimation, if enabled, is used only to suggest a country selection; users can correct it.</>],
      ["4. Email and service providers", <>Welp uses third-party providers to host the application and database, authenticate accounts, measure service reliability, and deliver emails. If payment-proof analysis is enabled, the submitted file or relevant content may be sent to OpenAI's API to extract visible payment details and flag inconsistencies. This is an assistive review only, not payment verification. Provider names and material changes will be reflected here before the related feature is launched.</>],
      ["5. International processing", <>Welp is operated from India, while invoice creators may email recipients in other countries. Providers may process data in other locations. Where applicable law requires safeguards for international transfers or processor contracts, we will implement them before relying on the relevant processing. Contact us for information about the providers and transfer safeguards applicable to your request.</>],
      ["6. Sharing", <>We do not sell personal information. We share only with service providers acting on our instructions, with a recipient when a creator asks Welp to email an invoice, when you direct us to share information, or when disclosure is required to comply with law or protect rights and security. Providers may process data under their own legal obligations and contractual terms.</>],
      ["7. Retention and deletion", <>We keep information while needed to provide the service, for the purposes described here, and for applicable legal, security, or dispute requirements. Retention is record-specific: invoice/accounting records, uploaded evidence, account data, backups, and security logs may have different periods. Users may request account deletion; data that is not required to be retained will be deleted or de-identified, while narrowly necessary records may be restricted and retained for the applicable period. See the Data Retention page. We will not promise that all records can be erased immediately.</>],
      ["8. Your choices and requests", <>You may request access, correction, or deletion of information, raise a privacy concern, or ask how your information is used by emailing <a className="text-foreground underline underline-offset-4" href={`mailto:${contactEmail}`}>{contactEmail}</a>. We may need to verify identity and authority before responding. Some requests may be limited where retention is required by law or necessary for security, rights, or the service. Invoice recipients should also contact the creator who sent the invoice.</>],
      ["9. Security", <>We use reasonable technical and organizational safeguards appropriate to the service, including access controls and secure transmission where supported. No internet service can promise perfect security. If a breach affects personal data, we will take required response steps and provide notices required by applicable law.</>],
      ["10. Children", <>Welp is designed for business and professional invoicing, not for children. Do not create an account or submit children's personal data unless you have authority and have met all applicable requirements.</>],
      ["11. Changes and contact", <>We will update this Notice when our processing changes and show the effective date above. Privacy contact: <a className="text-foreground underline underline-offset-4" href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>],
    ],
  },
  "data-retention": {
    title: "Data Retention and Account Deletion",
    updated: "13 December 2026",
    intro: "Welp aims to collect only information needed for invoicing and to keep it only as long as it is needed. Different records can have different retention requirements; there is no single retention period that applies to every invoice, bank detail, file, user, or business.",
    sections: [
      ["1. Current service and planned controls", <>Welp currently stores account, customer, invoice, and business/bank details to provide the workspace. UPI payment links, proof uploads, per-record expiry settings, automated exports, and self-service account deletion are not yet available. Until a control is provided in the product, users can send a request to <a className="text-foreground underline underline-offset-4" href={`mailto:${contactEmail}`}>{contactEmail}</a>. We will update this page before enabling new payment-proof or automated-retention features.</>],
      ["2. User-selected evidence retention", <>When payment-proof uploads and retention controls launch, the planned default for proof files is one year. Creators will be able to select an expiry between three days and five years, or choose no automatic expiry. A deadline is a data-storage setting, not a payment deadline. We plan to send an email and in-app reminder at least 72 hours before an eligible file expires, with a direct option to extend its retention. This setting will not override a legal retention obligation or a separate mandatory log period.</>],
      ["3. Invoice and accounting records", <>Creators are responsible for determining which records their business must keep. For example, GST and company recordkeeping rules prescribe periods for certain records and entities; these are not blanket rules for every Welp user or every bank detail. If a record must be retained to comply with law, Welp may retain the minimum necessary record for the applicable period after account closure. We will identify the record category, reason, and expected end date where we can determine them. Users should export records they need for their own books before deleting an account.</>],
      ["4. Account deletion", <>We intend to provide a clear account-deletion flow. It will explain what is deleted, what may be retained, and why before the user confirms. Data eligible for deletion will be removed from active systems; records subject to a specific legal hold or retention duty will be separated from routine access, protected, and deleted when that basis expires. Account deletion may not instantly remove data from backups, security logs, or provider systems; those copies expire under their documented schedules.</>],
      ["5. Security logs and backups", <>Security, access, and processing logs may be retained separately from user content to investigate incidents, secure the service, and meet legal requirements. Indian CERT-In directions require covered entities to maintain certain ICT system logs for 180 days in India. The notified DPDP Rules also contain a minimum one-year retention requirement for specified processing data and logs when those provisions commence. These logs are not a general-purpose archive of invoice contents.</>],
      ["6. Restricted archive", <>Where retention is legally required after account deletion, the intended approach is to restrict the record from ordinary product use, encrypt it, limit and log access, and set a deletion date tied to the specific legal basis. “Restricted” does not mean no service provider can technically process the storage or that access is impossible; providers operate infrastructure under contract, and authorized access may be needed for security, maintenance, or a lawful order.</>],
      ["7. Data export", <>We intend to provide an export that includes a readable PDF index/report, structured data, and files associated with the account. Export preparation time depends on the amount and type of data. The product should show a progress state and an estimate rather than promise an exact completion time before the export is generated. Download links will be protected and expire.</>],
      ["8. Legal references", <>Examples relevant to some users include the Digital Personal Data Protection Act, 2023 and its Rules; sections 35–36 of the Central Goods and Services Tax Act, 2017; section 128 of the Companies Act, 2013; applicable Income-tax record rules; and CERT-In directions. Whether a provision applies depends on the person, business, record, and facts. This page is informational and does not provide tax or legal advice. <a className="text-foreground underline underline-offset-4" href="https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf" target="_blank" rel="noreferrer">DPDP Act</a> · <a className="text-foreground underline underline-offset-4" href="https://cbic-gst.gov.in/pdf/CGST-Act-Updated-01082021.pdf" target="_blank" rel="noreferrer">CGST Act</a> · <a className="text-foreground underline underline-offset-4" href="https://upload.indiacode.nic.in/showfile?actid=AC_CG_61_1375_00003_00003_1594717497353&filename=the_companies_act%2C_2013_no._18_of_2013_date_29.08.2013.pdf&type=actfile" target="_blank" rel="noreferrer">Companies Act</a> · <a className="text-foreground underline underline-offset-4" href="https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf" target="_blank" rel="noreferrer">CERT-In Directions</a>.</>],
      ["9. Contact", <>To request deletion, ask about retained records, or raise a concern, contact <a className="text-foreground underline underline-offset-4" href={`mailto:${contactEmail}`}>{contactEmail}</a>. We may verify your identity and explain any legal or security reason that limits deletion.</>],
    ],
  },
} as const;

export function generateStaticParams() {
  return Object.keys(documents).map((document) => ({ document }));
}

export default async function LegalDocumentPage({ params }: { params: Promise<{ document: string }> }) {
  const { document } = await params;
  if (!(document in documents)) notFound();
  const page = documents[document as keyof typeof documents];
  return (
    <main className="workspace-page">
      <article className="mx-auto max-w-3xl">
        <p className="page-eyebrow">Welp · Legal & privacy</p>
        <h1 className="page-title">{page.title}</h1>
        <p className="mt-3 text-xs text-muted-foreground">Last updated {page.updated}</p>
        <p className="mt-8 border-l-2 border-foreground/30 pl-4 text-base leading-7 text-muted-foreground">{page.intro}</p>
        <div className="mt-10 space-y-8">
          {page.sections.map(([heading, body]) => (
            <section key={heading}>
              <h2 className="text-lg font-medium text-foreground">{heading}</h2>
              <div className="mt-2 text-sm leading-7 text-muted-foreground">{body}</div>
            </section>
          ))}
        </div>
        <nav aria-label="Legal pages" className="mt-14 flex flex-wrap gap-5 border-t border-border pt-6 text-sm">
          <Link href="/legal/terms" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Terms</Link>
          <Link href="/legal/privacy" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Privacy Notice</Link>
          <Link href="/legal/data-retention" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Data Retention</Link>
        </nav>
      </article>
    </main>
  );
}

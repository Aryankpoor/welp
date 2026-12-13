import { invoicesDB, customersDB, bankInfoDB } from ".";
import { invoicesTable, customersTable, bankInfoTable, paymentProofsTable, user } from "./schema";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";

// Add a row to the invoices table.
export const createInvoice = async (invoice: any) => {
  const [created] = await invoicesDB.insert(invoicesTable).values({
    owner_id: invoice.user_id,
    customer_id: invoice.customer_id,
    title: invoice.title,
    items: invoice.items,
    total_amount: invoice.total_amount,
    // Every invoice gets a private, unguessable customer page for payment proof uploads.
    payment_token: randomUUID(),
    payment_status: "unpaid",
    due_date: invoice.due_date || null,
    payment_link_expires_at: invoice.enable_upi && invoice.payment_link_expires_at ? invoice.payment_link_expires_at : null,
  }).returning({ id: invoicesTable.id, payment_token: invoicesTable.payment_token });
  return created;
};

// Get a user's invoices.
export const getUserInvoices = async (user_id: string) => {
  return await invoicesDB
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.owner_id, user_id))
    .orderBy(desc(invoicesTable.created_at));
};

// Get a single invoice owned by this user.
export const getSingleInvoice = async (id: number, user_id: string) => {
  return await invoicesDB
    .select()
    .from(invoicesTable)
    .where(and(eq(invoicesTable.id, id), eq(invoicesTable.owner_id, user_id)));
};

export const getInvoiceByPaymentToken = async (token: string) => {
  const [invoice] = await invoicesDB.select().from(invoicesTable).where(eq(invoicesTable.payment_token, token)).limit(1);
  return invoice;
};

export const markPaymentLinkAccessed = async (token: string) => {
  await invoicesDB.update(invoicesTable)
    .set({ payment_link_accessed_at: new Date() })
    .where(and(eq(invoicesTable.payment_token, token), isNull(invoicesTable.payment_link_accessed_at)));
};

export const getInvoiceProofs = async (invoice_id: number) => invoicesDB
  .select()
  .from(paymentProofsTable)
  .where(eq(paymentProofsTable.invoice_id, invoice_id))
  .orderBy(asc(paymentProofsTable.created_at));

export const getInvoiceProof = async (proof_id: number, invoice_id: number) => {
  const [proof] = await invoicesDB.select().from(paymentProofsTable)
    .where(and(eq(paymentProofsTable.id, proof_id), eq(paymentProofsTable.invoice_id, invoice_id)))
    .limit(1);
  return proof;
};

export const createInvoiceProof = async (proof: {
  invoice_id: number; object_key: string; file_name: string; content_type: string; file_size: number; ai_review_consent: boolean;
}) => {
  const [created] = await invoicesDB.insert(paymentProofsTable).values(proof).returning();
  return created;
};

export const finalizeInvoiceProofUpload = async (proof_id: number, invoice_id: number, object_key: string, aiReview?: { status: string; result: string | null; reviewedAt: Date | null }) => {
  const [proof] = await invoicesDB.update(paymentProofsTable)
    .set({ object_key, uploaded: true, ai_review_status: aiReview?.status ?? "not_requested", ai_review_result: aiReview?.result ?? null, ai_reviewed_at: aiReview?.reviewedAt ?? null })
    .where(and(eq(paymentProofsTable.id, proof_id), eq(paymentProofsTable.invoice_id, invoice_id)))
    .returning();
  return proof;
};

export const updateInvoiceProofReview = async (proof_id: number, invoice_id: number, review: { status: string; result: string | null; reviewedAt: Date | null }) => {
  const [updated] = await invoicesDB.update(paymentProofsTable)
    .set({ ai_review_status: review.status, ai_review_result: review.result, ai_reviewed_at: review.reviewedAt })
    .where(and(eq(paymentProofsTable.id, proof_id), eq(paymentProofsTable.invoice_id, invoice_id), eq(paymentProofsTable.uploaded, true)))
    .returning();
  return updated;
};

export const deleteInvoiceProof = async (proof_id: number, invoice_id: number) => {
  await invoicesDB.delete(paymentProofsTable)
    .where(and(eq(paymentProofsTable.id, proof_id), eq(paymentProofsTable.invoice_id, invoice_id)));
};

export const setInvoicePaymentStatus = async (invoice_id: number, owner_id: string, status: "paid" | "unpaid") => {
  const [updated] = await invoicesDB.update(invoicesTable)
    .set({ payment_status: status, payment_status_updated_at: new Date(), payment_paid_at: status === "paid" ? new Date() : null })
    .where(and(eq(invoicesTable.id, invoice_id), eq(invoicesTable.owner_id, owner_id)))
    .returning();
  return updated;
};

export const markInvoiceSent = async (invoice_id: number, owner_id: string) => {
  const [updated] = await invoicesDB.update(invoicesTable)
    .set({ invoice_sent_at: new Date() })
    .where(and(eq(invoicesTable.id, invoice_id), eq(invoicesTable.owner_id, owner_id)))
    .returning();
  return updated;
};

export const markInvoiceDownloaded = async (invoice_id: number, owner_id: string) => {
  const [updated] = await invoicesDB.update(invoicesTable)
    .set({ downloaded_at: new Date() })
    .where(and(eq(invoicesTable.id, invoice_id), eq(invoicesTable.owner_id, owner_id), isNull(invoicesTable.downloaded_at)))
    .returning();
  if (updated) return updated;
  const [existing] = await getSingleInvoice(invoice_id, owner_id);
  return existing;
};

export const markCustomerPaymentClaimed = async (token: string) => {
  const [updated] = await invoicesDB.update(invoicesTable)
    .set({ payment_status: "customer_claimed", customer_marked_paid_at: new Date(), payment_status_updated_at: new Date() })
    .where(eq(invoicesTable.payment_token, token))
    .returning();
  return updated;
};

// Get a user's customers.
export const getCustomers = async (user_id: string) => {
  return await customersDB
    .select()
    .from(customersTable)
    .where(eq(customersTable.owner_id, user_id))
    .orderBy(desc(customersTable.created_at));
};

// Get a single customer owned by this user.
export const getSingleCustomer = async (name: string, user_id: string) => {
  return await customersDB
    .select()
    .from(customersTable)
    .where(and(eq(customersTable.name, name), eq(customersTable.owner_id, user_id)));
};

// Add a row to the customers table.
export const addCustomer = async (customer: Customer) => {
  await customersDB.insert(customersTable).values({
    owner_id: customer.user_id,
    name: customer.name,
    email: customer.email,
    address: customer.address,
  });
};

// Delete a customer owned by this user.
export const deleteCustomer = async (id: number, user_id: string) => {
  await customersDB
    .delete(customersTable)
    .where(and(eq(customersTable.id, id), eq(customersTable.owner_id, user_id)));
};

// Get a user's payment information.
export const getUserBankInfo = async (user_id: string) => {
  return await bankInfoDB
    .select()
    .from(bankInfoTable)
    .where(eq(bankInfoTable.owner_id, user_id));
};

export const getUserNationality = async (user_id: string) => {
  const [profile] = await invoicesDB.select({ nationality: user.nationality }).from(user).where(eq(user.id, user_id)).limit(1);
  return profile?.nationality ?? null;
};

// Insert or update a user's payment information.
export const updateBankInfo = async (info: {
  user_id: string;
  account_information: string;
  upi_id: string | null;
  account_name: string;
  currency: string;
}) => {
  await bankInfoDB
    .insert(bankInfoTable)
    .values({
      owner_id: info.user_id,
      account_information: info.account_information,
      upi_id: info.upi_id,
      account_name: info.account_name,
      currency: info.currency,
    })
    .onConflictDoUpdate({
      target: bankInfoTable.owner_id,
      set: {
        account_information: info.account_information,
        upi_id: info.upi_id,
        account_name: info.account_name,
        currency: info.currency,
      },
    });
};

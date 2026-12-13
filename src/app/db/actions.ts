import { db, invoicesDB, customersDB, bankInfoDB } from ".";
import { invoicesTable, customersTable, bankInfoTable, paymentProofsTable, proofRetentionSettings, userNotifications, user } from "./schema";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";

// Add a row to the invoices table.
export const createInvoice = async (invoice: any) => {
  const [created] = await invoicesDB.insert(invoicesTable).values({
    owner_id: invoice.user_id,
    customer_id: invoice.customer_id,
    title: invoice.title,
    items: invoice.items,
    total_amount: invoice.total_amount,
    currency: invoice.currency,
    show_upi_id: invoice.show_upi_id,
    // Every invoice gets a private, unguessable customer page for payment proof uploads.
    payment_token: randomUUID(),
    payment_status: "unpaid",
    due_date: invoice.due_date || null,
    payment_link_expires_at: invoice.enable_upi && invoice.payment_link_expires_at ? invoice.payment_link_expires_at : null,
  }).returning({ id: invoicesTable.id, payment_token: invoicesTable.payment_token });
  return created;
};

export const updateInvoice = async (invoiceId: number, ownerId: string, invoice: {
  customer_id: string; title: string; items: string; total_amount: string; due_date: string | null;
}) => {
  const [updated] = await invoicesDB.update(invoicesTable).set({
    customer_id: invoice.customer_id,
    title: invoice.title,
    items: invoice.items,
    total_amount: invoice.total_amount,
    due_date: invoice.due_date,
  }).where(and(eq(invoicesTable.id, invoiceId), eq(invoicesTable.owner_id, ownerId))).returning();
  return updated;
};

export const deleteInvoice = async (invoiceId: number, ownerId: string) => {
  const [deleted] = await invoicesDB.delete(invoicesTable)
    .where(and(eq(invoicesTable.id, invoiceId), eq(invoicesTable.owner_id, ownerId)))
    .returning({ id: invoicesTable.id });
  return deleted;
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

export const finalizeInvoiceProofUpload = async (proof_id: number, invoice_id: number, object_key: string, aiReview?: { status: string; result: string | null; reviewedAt: Date | null }, retentionExpiresAt?: Date | null) => {
  const [proof] = await invoicesDB.update(paymentProofsTable)
    .set({ object_key, uploaded: true, ai_review_status: aiReview?.status ?? "not_requested", ai_review_result: aiReview?.result ?? null, ai_reviewed_at: aiReview?.reviewedAt ?? null, retention_expires_at: retentionExpiresAt ?? null })
    .where(and(eq(paymentProofsTable.id, proof_id), eq(paymentProofsTable.invoice_id, invoice_id)))
    .returning();
  return proof;
};

export const deleteInvoiceProof = async (proof_id: number, invoice_id: number) => {
  await invoicesDB.delete(paymentProofsTable)
    .where(and(eq(paymentProofsTable.id, proof_id), eq(paymentProofsTable.invoice_id, invoice_id)));
};

export const getProofRetentionDays = async (user_id: string) => {
  const [setting] = await invoicesDB.select().from(proofRetentionSettings).where(eq(proofRetentionSettings.user_id, user_id)).limit(1);
  return setting ? setting.proof_retention_days : 365;
};

export const saveProofRetentionDays = async (user_id: string, days: number | null) => {
  await invoicesDB.insert(proofRetentionSettings).values({ user_id, proof_retention_days: days, updated_at: new Date() })
    .onConflictDoUpdate({ target: proofRetentionSettings.user_id, set: { proof_retention_days: days, updated_at: new Date() } });
};

export const getUserProofsWithInvoices = async (user_id: string) => invoicesDB
  .select({ proof: paymentProofsTable, invoice: invoicesTable })
  .from(paymentProofsTable).innerJoin(invoicesTable, eq(paymentProofsTable.invoice_id, invoicesTable.id))
  .where(and(eq(invoicesTable.owner_id, user_id), eq(paymentProofsTable.uploaded, true)))
  .orderBy(asc(paymentProofsTable.created_at));

export const deleteUploadedProofRecord = async (proof_id: number) => {
  await invoicesDB.delete(paymentProofsTable).where(eq(paymentProofsTable.id, proof_id));
};

export const markProofRetentionNoticeSent = async (proof_id: number) => {
  await invoicesDB.update(paymentProofsTable).set({ retention_notice_sent_at: new Date() })
    .where(and(eq(paymentProofsTable.id, proof_id), isNull(paymentProofsTable.retention_notice_sent_at)));
};

export const resetProofRetentionNotices = async (user_id: string, days: number | null) => {
  const ownedInvoices = await invoicesDB.select({ id: invoicesTable.id }).from(invoicesTable).where(eq(invoicesTable.owner_id, user_id));
  const invoiceIds = ownedInvoices.map((invoice) => invoice.id);
  if (invoiceIds.length) {
    const expiresAt = days === null ? null : new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    await invoicesDB.update(paymentProofsTable).set({ retention_notice_sent_at: null, retention_expires_at: expiresAt })
      .where(inArray(paymentProofsTable.invoice_id, invoiceIds));
  }
  await invoicesDB.delete(userNotifications).where(and(eq(userNotifications.user_id, user_id), eq(userNotifications.kind, "proofs_expiring")));
};

export const createUserNotification = async (notification: { id: string; user_id: string; kind: string; message: string }) => {
  const [created] = await invoicesDB.insert(userNotifications).values(notification).onConflictDoNothing({ target: userNotifications.id }).returning();
  return created;
};

export const getUserNotifications = async (user_id: string) => invoicesDB.select().from(userNotifications)
  .where(eq(userNotifications.user_id, user_id)).orderBy(desc(userNotifications.created_at)).limit(20);

export const markUserNotificationsRead = async (user_id: string, notificationIds: string[]) => {
  if (!notificationIds.length) return;
  await invoicesDB.update(userNotifications).set({ read_at: new Date() })
    .where(and(eq(userNotifications.user_id, user_id), inArray(userNotifications.id, notificationIds), isNull(userNotifications.read_at)));
};

export const markNotificationEmailSent = async (notification_id: string) => {
  await invoicesDB.update(userNotifications).set({ email_sent_at: new Date() })
    .where(and(eq(userNotifications.id, notification_id), isNull(userNotifications.email_sent_at)));
};

export const getPendingNotificationEmails = async () => invoicesDB.select().from(userNotifications)
  .where(isNull(userNotifications.email_sent_at)).orderBy(asc(userNotifications.created_at)).limit(100);

export const setInvoicePaymentStatus = async (invoice_id: number, owner_id: string, status: "paid" | "partial" | "unpaid", amountReceived: string) => {
  const [updated] = await invoicesDB.update(invoicesTable)
    .set({ payment_status: status, amount_received: amountReceived, payment_status_updated_at: new Date(), payment_paid_at: status === "paid" ? new Date() : null })
    .where(and(eq(invoicesTable.id, invoice_id), eq(invoicesTable.owner_id, owner_id)))
    .returning();
  return updated;
};

export const updateInvoiceLogo = async (user_id: string, objectKey: string | null) => {
  const [updated] = await invoicesDB.update(bankInfoTable).set({ invoice_logo_object_key: objectKey }).where(eq(bankInfoTable.owner_id, user_id)).returning();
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

export const updateCustomer = async (id: number, ownerId: string, oldName: string, customer: { name: string; email: string; address: string }) => {
  return await db.transaction(async (tx) => {
    const [updated] = await tx.update(customersTable).set({
      name: customer.name,
      email: customer.email,
      address: customer.address,
    }).where(and(eq(customersTable.id, id), eq(customersTable.owner_id, ownerId))).returning();
    if (updated) {
      // Invoice rows keep the customer name as their historical customer reference.
      // Keep that reference aligned so past invoices resolve to the edited contact.
      await tx.update(invoicesTable).set({ customer_id: customer.name })
        .where(and(eq(invoicesTable.owner_id, ownerId), eq(invoicesTable.customer_id, oldName)));
    }
    return updated;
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
  show_upi_id_on_invoice: boolean;
}) => {
  await bankInfoDB
    .insert(bankInfoTable)
    .values({
      owner_id: info.user_id,
      account_information: info.account_information,
      upi_id: info.upi_id,
      account_name: info.account_name,
      currency: info.currency,
      show_upi_id_on_invoice: info.show_upi_id_on_invoice,
    })
    .onConflictDoUpdate({
      target: bankInfoTable.owner_id,
      set: {
        account_information: info.account_information,
        upi_id: info.upi_id,
        account_name: info.account_name,
        currency: info.currency,
        show_upi_id_on_invoice: info.show_upi_id_on_invoice,
      },
    });
};

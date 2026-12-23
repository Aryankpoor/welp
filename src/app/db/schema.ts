import { boolean, text, serial, pgTable, timestamp, numeric, integer, date, check, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Better Auth tables. Keep the property names aligned with Better Auth's
// default Drizzle schema so its adapter can use them without custom mapping.
export const user = pgTable("user", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("emailVerified").notNull().default(false),
    image: text("image"),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt").notNull().defaultNow(),
    nationality: text("nationality"),
    termsAcceptedAt: timestamp("termsAcceptedAt"),
    termsVersion: text("termsVersion"),
    hasCompletedGuide: boolean("has_completed_guide").notNull().default(true),
});

export const session = pgTable("session", {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expiresAt").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt").notNull().defaultNow(),
    ipAddress: text("ipAddress"),
    userAgent: text("userAgent"),
    userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const adminPasskeySession = pgTable("admin_passkey_session", {
  sessionId: text("session_id").primaryKey().references(() => session.id, { onDelete: "cascade" }),
  verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
});

export const account = pgTable("account", {
    id: text("id").primaryKey(),
    accountId: text("accountId").notNull(),
    providerId: text("providerId").notNull(),
    userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("accessToken"),
    refreshToken: text("refreshToken"),
    idToken: text("idToken"),
    accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
    refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const passkey = pgTable("passkey", {
  id: text("id").primaryKey(),
  name: text("name"),
  publicKey: text("publicKey").notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  credentialID: text("credentialID").notNull().unique(),
  counter: integer("counter").notNull(),
  deviceType: text("deviceType").notNull(),
  backedUp: boolean("backedUp").notNull(),
  transports: text("transports"),
  createdAt: timestamp("createdAt"),
  aaguid: text("aaguid"),
}, (table) => [index("passkey_user_id_idx").on(table.userId)]);

export const verification = pgTable("verification", {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});


export const invoicesTable = pgTable("invoices", {
    id: serial("id").primaryKey().notNull(),
    owner_id: text("owner_id").notNull(),
    customer_id: text("customer_id").notNull(),
    title: text("title").notNull(),
    items: text("items").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    total_amount: numeric("total_amount").notNull(),
    currency: text("currency").notNull().default("$"),
    show_upi_id: boolean("show_upi_id").notNull().default(true),
    due_date: date("due_date", { mode: "string" }),
    invoice_sent_at: timestamp("invoice_sent_at"),
    downloaded_at: timestamp("downloaded_at"),
    // Public payment links use a random token instead of the sequential invoice id.
    payment_token: text("payment_token").unique(),
    payment_status: text("payment_status").notNull().default("unpaid"),
    payment_link_expires_at: timestamp("payment_link_expires_at"),
    payment_link_accessed_at: timestamp("payment_link_accessed_at"),
    customer_marked_paid_at: timestamp("customer_marked_paid_at"),
    payment_paid_at: timestamp("payment_paid_at"),
    payment_status_updated_at: timestamp("payment_status_updated_at"),
    amount_received: numeric("amount_received").notNull().default("0"),
}, (table) => [check("invoices_amount_received_consistent", sql`(${table.payment_status} = 'paid' AND ${table.amount_received} = ${table.total_amount}) OR (${table.payment_status} = 'partial' AND ${table.amount_received} > 0 AND ${table.amount_received} < ${table.total_amount}) OR (${table.payment_status} NOT IN ('paid', 'partial') AND ${table.amount_received} = 0)`)]);

export const paymentProofsTable = pgTable("payment_proofs", {
    id: serial("id").primaryKey().notNull(),
    invoice_id: integer("invoice_id").notNull().references(() => invoicesTable.id, { onDelete: "cascade" }),
    object_key: text("object_key").notNull().unique(),
    file_name: text("file_name").notNull(),
    content_type: text("content_type").notNull(),
    file_size: integer("file_size").notNull(),
    uploaded: boolean("uploaded").notNull().default(false),
    ai_review_consent: boolean("ai_review_consent").notNull().default(false),
    ai_review_status: text("ai_review_status").notNull().default("not_requested"),
    ai_review_result: text("ai_review_result"),
    ai_reviewed_at: timestamp("ai_reviewed_at"),
    retention_notice_sent_at: timestamp("retention_notice_sent_at"),
    retention_expires_at: timestamp("retention_expires_at"),
    created_at: timestamp("created_at").notNull().defaultNow(),
});

export const proofRetentionSettings = pgTable("proof_retention_settings", {
    user_id: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
    proof_retention_days: integer("proof_retention_days").default(365),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [check("proof_retention_days_range", sql`${table.proof_retention_days} IS NULL OR ${table.proof_retention_days} BETWEEN 3 AND 1825`)]);

export const userNotifications = pgTable("user_notifications", {
    id: text("id").primaryKey(),
    user_id: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    message: text("message").notNull(),
    created_at: timestamp("created_at").notNull().defaultNow(),
    read_at: timestamp("read_at"),
    email_sent_at: timestamp("email_sent_at"),
}, (table) => [index("user_notifications_user_created_idx").on(table.user_id, table.created_at)]);


export const customersTable = pgTable("customers", {
    id: serial("id").primaryKey().notNull(),
    created_at: timestamp("created_at").defaultNow(),
    owner_id: text("owner_id").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    address: text("address").notNull(),
})

export const bankInfoTable = pgTable("bank_info", {
    id: serial("id").primaryKey().notNull(),
    owner_id: text("owner_id").notNull().unique(),
    account_information: text("account_information").notNull(),
    upi_id: text("upi_id"),
    account_name: text("account_name").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    currency: text("currency").notNull(),
    show_upi_id_on_invoice: boolean("show_upi_id_on_invoice").notNull().default(true),
    invoice_logo_object_key: text("invoice_logo_object_key"),
})


// Anonymous daily aggregate for successful guest invoice generation.
// Stores only a UTC date and a total count; no invoice or visitor attributes.
export const guestInvoiceUsage = pgTable("guest_invoice_usage", {
    usage_date: date("usage_date", { mode: "string" }).primaryKey(),
    generated_count: integer("generated_count").notNull().default(0),
});

// Shared persistent request-rate buckets (stored as HMACs, never raw identifiers).
export const signupEmailCheckLimits = pgTable("signup_email_check_limits", {
    bucket_key: text("bucket_key").primaryKey(),
    hits: integer("hits").notNull().default(1),
    created_at: timestamp("created_at").notNull().defaultNow(),
});

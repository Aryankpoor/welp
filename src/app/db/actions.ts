import { invoicesDB, customersDB, bankInfoDB } from ".";
import { invoicesTable, customersTable, bankInfoTable } from "./schema";
import { and, desc, eq } from "drizzle-orm";

// Add a row to the invoices table.
export const createInvoice = async (invoice: any) => {
  await invoicesDB.insert(invoicesTable).values({
    owner_id: invoice.user_id,
    customer_id: invoice.customer_id,
    title: invoice.title,
    items: invoice.items,
    total_amount: invoice.total_amount,
  });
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

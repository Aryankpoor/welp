'use client'

import { useCallback, useEffect, useState } from "react"
import { useCurrentUser } from "@/lib/use-current-user"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Trash2, UserPlus, Users } from "lucide-react"
import { FeedbackDialog, type Feedback } from "@/app/components/FeedbackDialog"

interface Customer {
  id: string
  name: string
  email: string
  address: string
}

export default function Component() {
  const { isLoaded, isSignedIn, user } = useCurrentUser()
  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [customerAddress, setCustomerAddress] = useState("")
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await fetch("/api/customers")
      const data = await res.json()
      setCustomers(data.customers)
    } catch (err) {
      console.error("Failed to fetch customers:", err)
      setFeedback({ kind: "error", title: "Couldn’t load customers", message: "Please try again in a moment." })
    }
  }, [user])

  useEffect(() => {
    if (user) {
      fetchCustomers()
    }
  }, [fetchCustomers, user])

  const createCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerAddress,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Customer could not be added.")
      setFeedback({ title: "Customer added", message: data.message || "The customer is ready to use on your invoices." })
      setCustomerName("")
      setCustomerEmail("")
      setCustomerAddress("")
      fetchCustomers()
    } catch (err) {
      console.error("Failed to create customer:", err)
      setFeedback({ kind: "error", title: "Couldn’t add customer", message: err instanceof Error ? err.message : "Please try again in a moment." })
    } finally {
      setLoading(false)
    }
  }

  const deleteCustomer = async (customerId: string) => {
    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Customer could not be deleted.")
      setFeedback({ title: "Customer removed", message: data.message || "The customer was removed from your list." })
      fetchCustomers()
    } catch (err) {
      console.error("Failed to delete customer:", err)
      setFeedback({ kind: "error", title: "Couldn’t remove customer", message: err instanceof Error ? err.message : "Please try again in a moment." })
    }
  }

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    )
  }

  return (
    <main className="workspace-page">
      <header className="mb-8"><p className="page-eyebrow">Your workspace</p><h1 className="page-title">Customers</h1><p className="page-description">Keep the people you work with close at hand.</p></header>
      <div className="grid items-start gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card className="surface-panel overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserPlus className="h-4 w-4" /></span>
              Add a customer
            </CardTitle>
            <CardDescription>Add their billing details once, then choose them when you create an invoice.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={createCustomer} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer&apos;s Name</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerEmail">Email Address</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Enter email address of customer"
                  required
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerAddress">Billing Address</Label>
                <Textarea
                  id="customerAddress"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Enter customer's billing address"
                  required
                  className="min-h-24 rounded-xl"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full rounded-xl">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding Customer
                  </>
                ) : (
                  "Add Customer"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="surface-panel overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-foreground"><Users className="h-4 w-4" /></span>
              Your customers
            </CardTitle>
            <CardDescription>{customers.length} saved {customers.length === 1 ? "customer" : "customers"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell>{customer.address}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => deleteCustomer(customer.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete customer</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {customers.length === 0 && <TableRow><TableCell colSpan={4} className="py-12 text-center text-sm text-muted-foreground">Your customer list is empty. Add your first customer to get started.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      <FeedbackDialog feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}

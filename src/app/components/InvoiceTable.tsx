export default function InvoiceTable({ itemList }: { itemList: Item[] }) {
  const formatAmount = (amount: number) => amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm" aria-label="Invoice line items">
        <thead>
          <tr className="border-y border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
            <th className="py-3 pr-4 font-medium">Description</th>
            <th className="px-3 py-3 text-right font-medium">Unit cost</th>
            <th className="px-3 py-3 text-right font-medium">Qty</th>
            <th className="py-3 pl-3 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {itemList.map((item) => (
            <tr key={item.id} className="border-b border-slate-100">
              <td className="py-4 pr-4 font-medium text-slate-800">{item.name}</td>
              <td className="px-3 py-4 text-right tabular-nums text-slate-600">{formatAmount(Number(item.cost))}</td>
              <td className="px-3 py-4 text-right tabular-nums text-slate-600">{item.quantity}</td>
              <td className="py-4 pl-3 text-right font-medium tabular-nums text-slate-800">{formatAmount(Number(item.cost) * Number(item.quantity))}</td>
            </tr>
          ))}
          {itemList.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-slate-500">No items</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

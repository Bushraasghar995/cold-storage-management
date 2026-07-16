import React, { useState } from 'react';

const BillingView = () => {
  const [billing] = useState([
    { id: 'INV-9021', client: 'Asghar Traders', amount: 'Rs. 45,000', date: 'Jul 08, 2026', status: 'Paid' },
    { id: 'INV-9022', client: 'Sahiwal Agri Corp', amount: 'Rs. 82,000', date: 'Jul 09, 2026', status: 'Pending' },
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">Invoices & Billing History</h3>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition">
          Create Invoice
        </button>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
            <th className="p-4">Invoice No</th>
            <th className="p-4">Client Name</th>
            <th className="p-4">Amount Due</th>
            <th className="p-4">Issued Date</th>
            <th className="p-4">Payment Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
          {billing.map((bill) => (
            <tr key={bill.id} className="hover:bg-slate-50/50 transition">
              <td className="p-4 font-mono font-medium text-slate-400">{bill.id}</td>
              <td className="p-4 font-semibold text-slate-800">{bill.client}</td>
              <td className="p-4 text-slate-900 font-bold">{bill.amount}</td>
              <td className="p-4 text-slate-400">{bill.date}</td>
              <td className="p-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${bill.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {bill.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BillingView;
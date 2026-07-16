import React, { useState } from 'react';

const InventoryView = () => {
  const [inventory] = useState([
    { id: 'INV-001', name: 'Potatoes (Red)', batch: 'B-24', room: 'Room A', quantity: '450 bags', status: 'Optimal' },
    { id: 'INV-002', name: 'Apples (Gala)', batch: 'B-19', room: 'Room B', quantity: '210 crates', status: 'Warning' },
    { id: 'INV-003', name: 'Carrots', batch: 'B-31', room: 'Room A', quantity: '300 bags', status: 'Optimal' },
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">Inventory Items</h3>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition">
          + Add New Item
        </button>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
            <th className="p-4">ID</th>
            <th className="p-4">Item Name</th>
            <th className="p-4">Batch</th>
            <th className="p-4">Storage Room</th>
            <th className="p-4">Quantity</th>
            <th className="p-4">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
          {inventory.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/50 transition">
              <td className="p-4 font-mono font-medium text-slate-400">{item.id}</td>
              <td className="p-4 font-semibold text-slate-800">{item.name}</td>
              <td className="p-4">{item.batch}</td>
              <td className="p-4">{item.room}</td>
              <td className="p-4 font-medium">{item.quantity}</td>
              <td className="p-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.status === 'Optimal' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {item.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryView;
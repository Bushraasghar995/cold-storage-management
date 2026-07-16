import React, { useState } from 'react';
import { RiPlayListAddLine, RiSearchLine, RiDeleteBin6Line, RiEdit2Line } from 'react-icons/ri';

const VarietiesView = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [varieties] = useState([
    { name: 'Red Potatoes', description: 'High demand variety, optimized for long cold storage cycles.', status: 'Active' },
    { name: 'Lady Rosetta', description: 'Mainly utilized for crisping and high-quality chips manufacturing.', status: 'Active' },
    { name: 'Santé', description: 'White skin type with high disease resistance profile.', status: 'Inactive' },
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-fadeIn">
      {/* Header Controls */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-72">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <RiSearchLine size={18} />
          </span>
          <input
            type="text"
            placeholder="Search variety..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-all"
          />
        </div>
        
        <button className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all">
          <RiPlayListAddLine size={18} />
          Add Variety
        </button>
      </div>

      {/* Varieties Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
              <th className="p-4">Variety Name</th>
              <th className="p-4">Description</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
            {varieties.map((v, index) => (
              <tr key={index} className="hover:bg-slate-50/50 transition">
                <td className="p-4 font-bold text-slate-800">{v.name}</td>
                <td className="p-4 text-slate-500 max-w-md">{v.description}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${v.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {v.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-center gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition">
                      <RiEdit2Line size={16} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition">
                      <RiDeleteBin6Line size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VarietiesView;
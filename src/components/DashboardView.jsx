import React from 'react';

const DashboardView = ({ 
  customers, 
  stockInLog, 
  racks, 
  coldRooms, 
  getVarietyName, 
  getCustomerName 
}) => {
  // --- Calculations for Stats ---
  const totalCapacity = coldRooms.reduce((acc, curr) => acc + (Number(curr.capacity) || 0), 0);
  const totalOccupied = coldRooms.reduce((acc, curr) => acc + (Number(curr.occupiedCapacity) || 0), 0);
  const totalWeightStored = stockInLog.reduce((acc, curr) => acc + (Number(curr.currentBags) * (Number(curr.weightPerBag) || 50)), 0);
  const totalBags = stockInLog.reduce((acc, curr) => acc + (Number(curr.currentBags) || 0), 0);
  
  const occupiedPercent = totalCapacity > 0 ? Math.min(100, (totalOccupied / totalCapacity) * 100) : 0;
  const freePercent = 100 - occupiedPercent;

  // Additional Advanced Stats for your Requirements
  const occupiedRacksCount = racks.filter(r => (r.occupiedCapacity || 0) > 0).length;
  const availableRacksCount = racks.length - occupiedRacksCount;

  // Filter Today's Operations (Stock In / Stock Out)
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysStockIn = stockInLog
    .filter(item => item.entryDate === todayStr)
    .reduce((acc, curr) => acc + (Number(curr.bagsCount) || 0), 0);

  // Expiry Alerts (Bags expiring in next 30 days)
  const upcomingExpiryAlerts = stockInLog.filter(item => {
    if (!item.expiryDate) return false;
    const expDate = new Date(item.expiryDate);
    const today = new Date();
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 30; // 30 din ke andar expire hone wale
  });

  return (
    <div className="space-y-8 no-print p-4">
      {/* 1. TOP STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Customers</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-2">{customers.length}</h3>
        </div>
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Potato Bags</p>
          <h3 className="text-2xl font-bold text-indigo-600 mt-2">{totalBags} Bags</h3>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Weight</p>
          <h3 className="text-2xl font-bold text-emerald-600 mt-2">{totalWeightStored.toLocaleString()} kg</h3>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Cold Rooms Info</p>
          <h3 className="text-2xl font-bold text-cyan-600 mt-2">{coldRooms.length} Rooms</h3>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Racks</p>
          <h3 className="text-2xl font-bold text-rose-600 mt-2">{racks.length} Rows</h3>
        </div>
      </div>

      {/* 2. RACKS & DAILY FLOW STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-500 text-sm font-medium">Occupied Racks</p>
          <h4 className="text-xl font-bold text-amber-600 mt-1">{occupiedRacksCount}</h4>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-500 text-sm font-medium">Available Racks</p>
          <h4 className="text-xl font-bold text-emerald-600 mt-1">{availableRacksCount}</h4>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-500 text-sm font-medium">Today's Stock In</p>
          <h4 className="text-xl font-bold text-indigo-600 mt-1">{todaysStockIn} Bags</h4>
        </div>
      </div>

      {/* 3. CHARTS, ANALYTICS & RECENT ACTIVITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Capacity Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-slate-800 text-lg">Capacity Monitoring Bar</h4>
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">Limit: {totalCapacity} bags</span>
          </div>
          <div className="h-48 bg-slate-50 rounded-xl flex items-end justify-center gap-12 p-6">
            <div className="flex flex-col items-center h-full justify-end w-16">
              <div className="w-full bg-indigo-500 rounded-t-lg min-h-[4px] transition-all duration-500" style={{ height: `${occupiedPercent}%` }}></div>
              <span className="text-[10px] font-bold text-slate-500 mt-2">Occupied ({Math.round(occupiedPercent)}%)</span>
            </div>
            <div className="flex flex-col items-center h-full justify-end w-16">
              <div className="w-full bg-emerald-500 rounded-t-lg min-h-[4px] transition-all duration-500" style={{ height: `${freePercent}%` }}></div>
              <span className="text-[10px] font-bold text-slate-500 mt-2">Available ({Math.round(freePercent)}%)</span>
            </div>
          </div>
        </div>
        
        {/* Recent Operations */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h4 className="font-bold text-slate-800 text-lg mb-4">⚡ Recent Operations</h4>
          <div className="space-y-4 text-sm text-slate-600 overflow-y-auto max-h-[190px]">
            {stockInLog.slice(0, 4).map((op) => (
              <div key={op.id} className="border-l-2 border-blue-500 pl-3 py-1">
                <p className="text-slate-800 font-medium">Stock In: {op.bagsCount} bags ({getVarietyName(op.varietyId)})</p>
                <span className="text-xs text-slate-400">Customer: {getCustomerName(op.customerId)}</span>
              </div>
            ))}
            {stockInLog.length === 0 && (
              <p className="text-slate-400 text-center text-xs py-8">No recent stock-in operations.</p>
            )}
          </div>
        </div>
      </div>

      {/* 4. UPCOMING EXPIRY ALERTS */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h4 className="font-bold text-rose-600 text-lg mb-4">⚠️ Upcoming Expiry Alerts (Next 30 Days)</h4>
        <div className="overflow-x-auto">
          {upcomingExpiryAlerts.length > 0 ? (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-rose-50 text-rose-800 text-xs font-semibold uppercase">
                  <th className="p-3">Lot Number</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Bags Left</th>
                  <th className="p-3">Expiry Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {upcomingExpiryAlerts.map(item => (
                  <tr key={item.id} className="hover:bg-rose-50/20">
                    <td className="p-3 font-mono font-bold text-slate-800">#{item.lotNumber}</td>
                    <td className="p-3">{getCustomerName(item.customerId)}</td>
                    <td className="p-3 font-semibold text-rose-600">{item.currentBags} Bags</td>
                    <td className="p-3 font-mono text-slate-500">{item.expiryDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-emerald-600 text-sm font-medium bg-emerald-50 p-4 rounded-xl">
              Sab set hai! Agle 30 din mein koi stock expire nahi ho raha.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
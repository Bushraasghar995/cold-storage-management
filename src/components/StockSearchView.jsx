import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import { collection, onSnapshot } from "firebase/firestore";
import { RiSearchLine, RiUserLine, RiPhoneLine, RiFolderOpenLine, RiMapPinLine, RiCalendarLine } from 'react-icons/ri';

const StockSearchView = () => {
  const [stockLogs, setStockLogs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [coldRooms, setColdRooms] = useState([]);
  const [racks, setRacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search Filters States
  const [searchText, setSearchText] = useState(''); // Handles Receipt, Customer Name, Phone Number
  const [selectedVariety, setSelectedVariety] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedRack, setSelectedRack] = useState('');

  // Fetch Firestore Data
  useEffect(() => {
    if (!db) return;

    const unsubIn = onSnapshot(collection(db, "stockInLogs"), (snapshot) => {
      setStockLogs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    const unsubCustomers = onSnapshot(collection(db, "customers"), (snapshot) => {
      setCustomers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubVarieties = onSnapshot(collection(db, "varieties"), (snapshot) => {
      setVarieties(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubRooms = onSnapshot(collection(db, "coldRooms"), (snapshot) => {
      setColdRooms(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubRacks = onSnapshot(collection(db, "racks"), (snapshot) => {
      setRacks(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubIn();
      unsubCustomers();
      unsubVarieties();
      unsubRooms();
      unsubRacks();
    };
  }, []);

  // Helper resolvers to find names/numbers
  const getCustomer = (id) => customers.find(c => c.id === id) || { name: 'Unknown', phone: 'N/A' };
  const getVarietyName = (id) => varieties.find(v => v.id === id)?.name || 'Unknown';
  const getRoomNumber = (id) => {
    const r = coldRooms.find(room => room.id === id);
    return r ? (r.roomNumber || r.name) : 'Unknown';
  };
  const getRackNumber = (id) => {
    const r = racks.find(rack => rack.id === id);
    return r ? (r.rackNumber || r.name) : 'Unknown';
  };

  // --- FILTER LOGIC ---
  const filteredStock = stockLogs.filter(log => {
    const customer = getCustomer(log.customerId);
    const receiptStr = (log.receiptNumber || log.receiptNo || '').toLowerCase();
    const customerName = customer.name.toLowerCase();
    const customerPhone = customer.phone.toLowerCase();
    const searchVal = searchText.toLowerCase();

    // 1. Global text search (matches Receipt, Name, or Phone)
    const matchesText = 
      receiptStr.includes(searchVal) || 
      customerName.includes(searchVal) || 
      customerPhone.includes(searchVal);

    // 2. Dropdowns search
    const matchesVariety = selectedVariety ? log.varietyId === selectedVariety : true;
    const matchesRoom = selectedRoom ? log.coldRoomId === selectedRoom : true;
    const matchesRack = selectedRack ? log.rackId === selectedRack : true;

    return matchesText && matchesVariety && matchesRoom && matchesRack;
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Filter Search Panel (Fully Responsive Grid) */}
      <div className="p-4 sm:p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <RiSearchLine className="text-blue-600" /> Advanced Stock Search
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Text input for Receipt, Name, Phone */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Search Details</label>
            <input
              type="text"
              placeholder="Receipt, Name or Phone..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Variety Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Potato Variety</label>
            <select
              value={selectedVariety}
              onChange={(e) => setSelectedVariety(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Varieties</option>
              {varieties.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          {/* Cold Room Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cold Room</label>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Rooms</option>
              {coldRooms.map(r => (
                <option key={r.id} value={r.id}>{r.roomNumber || r.name}</option>
              ))}
            </select>
          </div>

          {/* Rack Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Rack Number</label>
            <select
              value={selectedRack}
              onChange={(e) => setSelectedRack(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">All Racks</option>
              {racks.map(r => (
                <option key={r.id} value={r.id}>{r.rackNumber || r.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Results Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center">
          <span className="text-sm font-bold text-slate-500">
            Found {filteredStock.length} Active Records
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Searching Stock...</div>
        ) : filteredStock.length === 0 ? (
          <div className="p-8 text-center text-slate-400">No matching stock logs found.</div>
        ) : (
          <>
            {/* --- DESKTOP VIEW (hidden on mobile, visible from md upwards) --- */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                    <th className="p-4">Receipt</th>
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Variety</th>
                    <th className="p-4">Bags & Weight</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Entry / Expiry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filteredStock.map((log) => {
                    const cust = getCustomer(log.customerId);
                    return (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-4 font-bold text-slate-800">
                          {log.receiptNumber || log.receiptNo || "N/A"}
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-slate-700">{cust.name}</div>
                          <div className="text-xs text-slate-400">{cust.phone}</div>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs font-semibold">
                            {getVarietyName(log.varietyId)}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{log.bagsCount} Bags</div>
                          <div className="text-xs text-slate-400">Total: {log.totalWeight || (log.bagsCount * 50)} Kg</div>
                        </td>
                        <td className="p-4">
                          <div className="text-xs text-slate-800">Room: <span className="font-semibold">{getRoomNumber(log.coldRoomId)}</span></div>
                          <div className="text-xs text-slate-500">Rack: <span className="font-semibold">{getRackNumber(log.rackId)}</span></div>
                        </td>
                        <td className="p-4">
                          <div className="text-xs text-emerald-600 font-medium">In: {log.entryDate}</div>
                          <div className="text-xs text-rose-500 font-semibold">Exp: {log.expiryDate}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* --- MOBILE VIEW CARDS (visible on mobile, hidden on desktop) --- */}
            <div className="block md:hidden divide-y divide-slate-100">
              {filteredStock.map((log) => {
                const cust = getCustomer(log.customerId);
                return (
                  <div key={log.id} className="p-4 hover:bg-slate-50/50 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800 text-sm">
                        Receipt: #{log.receiptNumber || log.receiptNo || "N/A"}
                      </span>
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-lg text-[11px] font-bold">
                        {getVarietyName(log.varietyId)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {/* Customer Info */}
                      <div className="space-y-0.5">
                        <div className="text-slate-400 uppercase font-bold text-[9px]">Customer</div>
                        <div className="font-semibold text-slate-700">{cust.name}</div>
                        <div className="text-slate-400">{cust.phone}</div>
                      </div>

                      {/* Location Info */}
                      <div className="space-y-0.5">
                        <div className="text-slate-400 uppercase font-bold text-[9px]">Location</div>
                        <div className="text-slate-700 font-medium">Room: {getRoomNumber(log.coldRoomId)}</div>
                        <div className="text-slate-500">Rack: {getRackNumber(log.rackId)}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs border-t border-dashed border-slate-100 pt-2">
                      {/* Quantities */}
                      <div>
                        <div className="text-slate-400 uppercase font-bold text-[9px]">Quantity</div>
                        <div className="font-bold text-slate-800">{log.bagsCount} Bags</div>
                        <div className="text-slate-500">{log.totalWeight || (log.bagsCount * 50)} Kg</div>
                      </div>

                      {/* Dates */}
                      <div>
                        <div className="text-slate-400 uppercase font-bold text-[9px]">Dates</div>
                        <div className="text-emerald-600 font-medium">In: {log.entryDate}</div>
                        <div className="text-rose-500 font-semibold">Exp: {log.expiryDate}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StockSearchView;
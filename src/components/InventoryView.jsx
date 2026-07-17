import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  deleteDoc, 
  updateDoc 
} from "firebase/firestore";
import { RiPlayListAddLine, RiSearchLine, RiDeleteBin6Line, RiCloseLine, RiInboxArchiveLine } from 'react-icons/ri';

const InventoryView = () => {
  const [stockLogs, setStockLogs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [coldRooms, setColdRooms] = useState([]);
  const [racks, setRacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Add Form States
  const [isAdding, setIsAdding] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [varietyId, setVarietyId] = useState('');
  const [bagsCount, setBagsCount] = useState('');
  const [weightPerBag, setWeightPerBag] = useState('50'); // Default weight in kg
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [coldRoomId, setColdRoomId] = useState('');
  const [rackId, setRackId] = useState('');
  const [remarks, setRemarks] = useState('');

  // Load All Required Collections from Firestore
  useEffect(() => {
    if (!db) {
      console.error("Database instance missing!");
      setLoading(false);
      return;
    }

    // 1. Fetch Customers
    const unsubCustomers = onSnapshot(collection(db, "customers"), (snapshot) => {
      setCustomers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // 2. Fetch Varieties
    const unsubVarieties = onSnapshot(collection(db, "varieties"), (snapshot) => {
      setVarieties(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // 3. Fetch Cold Rooms
    const unsubRooms = onSnapshot(collection(db, "coldRooms"), (snapshot) => {
      setColdRooms(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // 4. Fetch Racks
    const unsubRacks = onSnapshot(collection(db, "racks"), (snapshot) => {
      setRacks(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // 5. Fetch Stock In Logs
    const unsubStock = onSnapshot(collection(db, "stockInLogs"), (snapshot) => {
      const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setStockLogs(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading stock logs:", error);
      setLoading(false);
    });

    return () => {
      unsubCustomers();
      unsubVarieties();
      unsubRooms();
      unsubRacks();
      unsubStock();
    };
  }, []);

  // --- DYNAMIC & BULLETPROOF RACK FILTER LOGIC ---
  const availableRacks = racks.filter(r => {
    if (!coldRoomId) return false;

    // Selected cold room object nikal rahe hain state se
    const selectedRoom = coldRooms.find(room => room.id === coldRoomId);

    // 1. Direct match with selected Cold Room's Firestore unique Document ID
    const matchByDocId = r.coldRoomId?.toString().trim() === coldRoomId.toString().trim() ||
                        r.coldRoom?.toString().trim() === coldRoomId.toString().trim();

    if (matchByDocId) return true;

    // 2. Match with selected Cold Room's roomNumber (e.g., "12") or Name (e.g., "Cold Room A")
    if (selectedRoom) {
      const selectedRoomNum = selectedRoom.roomNumber?.toString().trim();
      const selectedRoomName = (selectedRoom.name || selectedRoom.roomName)?.toString().trim().toLowerCase();

      // Check against Rack's room reference properties
      const rackRoomIdRef = r.coldRoomId?.toString().trim();
      const rackRoomRef = r.coldRoom?.toString().trim();
      const rackRoomNumRef = r.roomNumber?.toString().trim();

      // Check by Room Number (match "12" with "12")
      if (selectedRoomNum && (
        rackRoomIdRef === selectedRoomNum || 
        rackRoomRef === selectedRoomNum || 
        rackRoomNumRef === selectedRoomNum
      )) {
        return true;
      }

      // Check by Room Name (match "cold room a" with "cold room a")
      if (selectedRoomName && (
        rackRoomIdRef?.toLowerCase() === selectedRoomName || 
        rackRoomRef?.toLowerCase() === selectedRoomName || 
        r.coldRoomName?.toString().trim().toLowerCase() === selectedRoomName
      )) {
        return true;
      }
    }

    return false;
  });

  // Helper: Auto Expiry Date Calculation (6 Months)
  const calculateExpiryDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    date.setMonth(date.getMonth() + 6);
    return date.toISOString().split('T')[0];
  };

  // Helper: Get Names for Table Rendering
  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';
  const getVarietyName = (id) => varieties.find(v => v.id === id)?.name || 'Unknown';
  const getRoomNumber = (id) => {
    const room = coldRooms.find(r => r.id === id);
    return room ? (room.roomNumber || room.name) : 'Unknown';
  };
  const getRackNumber = (id) => {
    const rack = racks.find(r => r.id === id);
    return rack ? (rack.rackNumber || rack.name || 'Unknown') : 'Unknown';
  };

  // Handle Add Stock In Entry
  const handleAddStock = async (e) => {
    e.preventDefault();
    if (!receiptNumber.trim() || !customerId || !varietyId || !bagsCount || !weightPerBag || !coldRoomId || !rackId) {
      alert("Please fill all required fields!");
      return;
    }

    const bags = Number(bagsCount);
    const weight = Number(weightPerBag);
    const totalWeight = bags * weight;
    const expiryDate = calculateExpiryDate(entryDate);

    try {
      await addDoc(collection(db, "stockInLogs"), {
        receiptNumber: receiptNumber.trim(),
        customerId,
        varietyId,
        bagsCount: bags,
        weightPerBag: weight,
        totalWeight,
        entryDate,
        expiryDate,
        coldRoomId,
        rackId,
        remarks: remarks.trim(),
        createdAt: new Date().toISOString()
      });

      // Update the Occupied Bags in selected Rack
      const selectedRack = racks.find(r => r.id === rackId);
      if (selectedRack) {
        const rackDocRef = doc(db, "racks", rackId);
        const newOccupied = (Number(selectedRack.occupiedBags || selectedRack.occupiedCapacity) || 0) + bags;
        await updateDoc(rackDocRef, {
          occupiedBags: newOccupied,
          // Support both field namings for capacity checking
          status: newOccupied >= (Number(selectedRack.maxCapacity || selectedRack.capacity) || 1000) ? 'Full' : 'Active'
        });
      }

      // Reset Form States
      setReceiptNumber('');
      setCustomerId('');
      setVarietyId('');
      setBagsCount('');
      setWeightPerBag('50');
      setColdRoomId('');
      setRackId('');
      setRemarks('');
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding stock entry:", error);
      alert("Stock entry create karne mein masla hua!");
    }
  };

  // Handle Delete Entry
  const handleDelete = async (log) => {
    if (window.confirm("Kya aap is Stock In entry ko delete karna chahte hain?")) {
      try {
        await deleteDoc(doc(db, "stockInLogs", log.id));

        // Deduct bags from the rack when entry is deleted
        const selectedRack = racks.find(r => r.id === log.rackId);
        if (selectedRack) {
          const rackDocRef = doc(db, "racks", log.rackId);
          const currentOccupied = Number(selectedRack.occupiedBags || selectedRack.occupiedCapacity) || 0;
          const newOccupied = Math.max(0, currentOccupied - log.bagsCount);
          await updateDoc(rackDocRef, {
            occupiedBags: newOccupied,
            status: newOccupied >= (Number(selectedRack.maxCapacity || selectedRack.capacity) || 1000) ? 'Full' : 'Active'
          });
        }
      } catch (error) {
        console.error("Error deleting stock log:", error);
      }
    }
  };

  // Search Filter
  const filteredLogs = stockLogs.filter(log => {
    const receipt = log.receiptNumber?.toLowerCase() || '';
    const custName = getCustomerName(log.customerId).toLowerCase();
    const query = searchTerm.toLowerCase();
    return receipt.includes(query) || custName.includes(query);
  });

  return (
    <div className="space-y-6 animate-fadeIn">

      {/* 1. Add Stock In Form Section */}
      {isAdding && (
        <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-4xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">New Potato Stock In (Entry)</h3>
            <button onClick={() => setIsAdding(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
              ✕
            </button>
          </div>
          <form onSubmit={handleAddStock} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Receipt Number</label>
                <input
                  type="text"
                  placeholder="e.g. REC-5001"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Customer</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  required
                >
                  <option value="">Select Customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Potato Variety</label>
                <select
                  value={varietyId}
                  onChange={(e) => setVarietyId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  required
                >
                  <option value="">Select Variety...</option>
                  {varieties.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Number of Bags</label>
                <input
                  type="number"
                  placeholder="e.g. 100"
                  value={bagsCount}
                  onChange={(e) => setBagsCount(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Weight Per Bag (Kg)</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={weightPerBag}
                  onChange={(e) => setWeightPerBag(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>

              {/* Calculated Fields Display */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Total Weight (Auto)</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600">
                  {(Number(bagsCount) * Number(weightPerBag)) || 0} Kg
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Entry Date</label>
                <input
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Expiry Date (6 Months Auto)</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-rose-600 animate-pulse">
                  {calculateExpiryDate(entryDate) || "---"}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cold Room</label>
                <select
                  value={coldRoomId}
                  onChange={(e) => { setColdRoomId(e.target.value); setRackId(''); }}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  required
                >
                  <option value="">Select Cold Room...</option>
                  {coldRooms.map(room => (
                    <option key={room.id} value={room.id}>{room.roomNumber || room.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Rack Number</label>
                <select
                  value={rackId}
                  onChange={(e) => setRackId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  disabled={!coldRoomId}
                  required
                >
                  <option value="">Select Rack...</option>
                  {availableRacks.map(rack => {
                    const capacity = Number(rack.maxCapacity || rack.capacity) || 1000;
                    const occupied = Number(rack.occupiedBags || rack.occupiedCapacity) || 0;
                    const available = Math.max(0, capacity - occupied);
                    return (
                      <option key={rack.id} value={rack.id}>
                        {rack.rackNumber || rack.name} (Avail: {available} Bags)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Remarks</label>
              <textarea
                placeholder="Any special remarks..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm h-20"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-sm transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition shadow-sm"
              >
                Save Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Directory & Table Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search receipt or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>

          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all"
            >
              <RiInboxArchiveLine size={18} />
              Stock In Entry
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading stock logs...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No stock entries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                  <th className="p-4">Receipt No.</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Variety</th>
                  <th className="p-4">Bags</th>
                  <th className="p-4">Total Wt.</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Dates</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredLogs.map((log) => {
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-4">
                        <span className="font-bold text-slate-800">{log.receiptNumber}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-700">{getCustomerName(log.customerId)}</span>
                      </td>
                      <td className="p-4">{getVarietyName(log.varietyId)}</td>
                      <td className="p-4">
                        <span className="font-bold">{log.bagsCount}</span> bags <span className="text-xs text-slate-400">({log.weightPerBag}kg)</span>
                      </td>
                      <td className="p-4 text-slate-700 font-semibold">{log.totalWeight} Kg</td>
                      <td className="p-4">
                        <div className="text-xs">
                          <div className="text-slate-800 font-medium">Room: {getRoomNumber(log.coldRoomId)}</div>
                          <div className="text-slate-500">Rack: {getRackNumber(log.rackId)}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-xs">
                          <div className="text-emerald-600">In: {log.entryDate}</div>
                          <div className="text-rose-600 font-semibold">Exp: {log.expiryDate}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleDelete(log)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Entry"
                          >
                            <RiDeleteBin6Line size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryView;
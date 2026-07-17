import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  updateDoc 
} from "firebase/firestore";
import { RiInboxUnarchiveLine, RiDeleteBin6Line } from 'react-icons/ri';

const StockOutView = () => {
  const [stockOutLogs, setStockOutLogs] = useState([]);
  const [stockInLogs, setStockInLogs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [racks, setRacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form States
  const [isReleasing, setIsReleasing] = useState(false);
  const [selectedInLogId, setSelectedInLogId] = useState('');
  const [bagsReleased, setBagsReleased] = useState('');
  const [releaseDate, setReleaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');

  // Auto-populated or calculated states based on selected Receipt
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Load Data directly from Firestore
  useEffect(() => {
    if (!db) return;

    // Fetch Stock In Logs
    const unsubIn = onSnapshot(collection(db, "stockInLogs"), (snapshot) => {
      setStockInLogs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Fetch Customers (This fixes the "Unknown" issue)
    const unsubCustomers = onSnapshot(collection(db, "customers"), (snapshot) => {
      setCustomers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Fetch Racks
    const unsubRacks = onSnapshot(collection(db, "racks"), (snapshot) => {
      setRacks(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Fetch Stock Out Logs
    const unsubOut = onSnapshot(collection(db, "stockOutLogs"), (snapshot) => {
      setStockOutLogs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return () => {
      unsubIn();
      unsubCustomers();
      unsubRacks();
      unsubOut();
    };
  }, []);

  // Handle Receipt Selection
  const handleReceiptChange = (inLogId) => {
    setSelectedInLogId(inLogId);
    if (!inLogId) {
      setSelectedReceipt(null);
      setBagsReleased('');
      return;
    }

    const inLog = stockInLogs.find(log => log.id === inLogId);
    if (inLog) {
      // Calculate already released bags for this receipt
      const alreadyReleased = stockOutLogs
        .filter(out => out.stockInLogId === inLogId)
        .reduce((sum, out) => sum + (Number(out.bagsReleased) || 0), 0);

      const remaining = Math.max(0, Number(inLog.bagsCount) - alreadyReleased);

      setSelectedReceipt({
        ...inLog,
        originalBags: inLog.bagsCount,
        remainingBags: remaining,
        weightPerBag: inLog.weightPerBag || 50
      });
      setBagsReleased('');
    }
  };

  // Handle Save Release (Stock Out)
  const handleSaveRelease = async (e) => {
    e.preventDefault();

    if (!selectedInLogId || !bagsReleased || Number(bagsReleased) <= 0) {
      alert("Please fill all fields with valid values!");
      return;
    }

    const releasedCount = Number(bagsReleased);

    if (releasedCount > selectedReceipt.remainingBags) {
      alert(`Oops! You cannot release more than remaining bags (${selectedReceipt.remainingBags} available).`);
      return;
    }

    const totalWeight = releasedCount * Number(selectedReceipt.weightPerBag);

    // Dynamic field check for Receipt Number safety
    const receiptNum = selectedReceipt.receiptNumber || selectedReceipt.receiptNo || "N/A";

    try {
      // 1. Create Stock Out Log
      await addDoc(collection(db, "stockOutLogs"), {
        stockInLogId: selectedInLogId,
        receiptNumber: receiptNum,
        customerId: selectedReceipt.customerId,
        bagsReleased: releasedCount,
        totalWeight,
        releaseDate,
        remarks: remarks.trim(),
        createdAt: new Date().toISOString()
      });

      // 2. Update Rack Capacity (Deduct released bags)
      const targetRack = racks.find(r => r.id === selectedReceipt.rackId);
      if (targetRack) {
        const rackDocRef = doc(db, "racks", selectedReceipt.rackId);
        const currentOccupied = Number(targetRack.occupiedBags || targetRack.occupiedCapacity) || 0;
        const newOccupied = Math.max(0, currentOccupied - releasedCount);
        
        await updateDoc(rackDocRef, {
          occupiedBags: newOccupied,
          status: newOccupied >= (Number(targetRack.maxCapacity || targetRack.capacity) || 1000) ? 'Full' : 'Active'
        });
      }

      // Reset
      setSelectedInLogId('');
      setSelectedReceipt(null);
      setBagsReleased('');
      setRemarks('');
      setIsReleasing(false);
      alert("Stock released successfully!");

    } catch (error) {
      console.error("Error creating stock out:", error);
      alert("Stock release generate karne mein error!");
    }
  };

  // Helper: Get Customer Name dynamically from Firestore State
  const getCustomerName = (id) => {
    const cust = customers.find(c => c.id === id);
    return cust ? cust.name : 'Unknown';
  };

  // Search Filter
  const filteredOutLogs = stockOutLogs.filter(log => {
    const receipt = (log.receiptNumber || log.receiptNo || '').toLowerCase();
    const custName = getCustomerName(log.customerId).toLowerCase();
    const query = searchTerm.toLowerCase();
    return receipt.includes(query) || custName.includes(query);
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. Add Stock Out Form */}
      {isReleasing && (
        <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-4xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">New Potato Stock Out (Release)</h3>
            <button onClick={() => { setIsReleasing(false); setSelectedReceipt(null); }} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
              ✕
            </button>
          </div>

          <form onSubmit={handleSaveRelease} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Select Active Stock-In Receipt */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Receipt Number</label>
                <select
                  value={selectedInLogId}
                  onChange={(e) => handleReceiptChange(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  required
                >
                  <option value="">Select Receipt...</option>
                  {stockInLogs.map(log => {
                    const rNum = log.receiptNumber || log.receiptNo || 'No Receipt';
                    return (
                      <option key={log.id} value={log.id}>
                        {rNum} - {getCustomerName(log.customerId)}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Customer Display */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Customer (Auto)</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600">
                  {selectedReceipt ? getCustomerName(selectedReceipt.customerId) : "---"}
                </div>
              </div>

              {/* Original Total Bags */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Total Stored Bags (Auto)</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600">
                  {selectedReceipt ? `${selectedReceipt.remainingBags} Bags` : "---"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Input: Bags Released */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Bags Released</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={bagsReleased}
                  onChange={(e) => setBagsReleased(e.target.value)}
                  max={selectedReceipt ? selectedReceipt.remainingBags : undefined}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                  disabled={!selectedReceipt}
                />
              </div>

              {/* Calculated Remaining Bags */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Remaining Bags (Auto)</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600">
                  {selectedReceipt && bagsReleased !== '' 
                    ? `${Math.max(0, selectedReceipt.remainingBags - Number(bagsReleased))} Bags` 
                    : selectedReceipt ? `${selectedReceipt.remainingBags} Bags` : "---"}
                </div>
              </div>

              {/* Calculated Released Weight */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Total Weight Released (Auto)</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-emerald-600">
                  {selectedReceipt && bagsReleased !== '' 
                    ? `${Number(bagsReleased) * Number(selectedReceipt.weightPerBag)} Kg` 
                    : "0 Kg"}
                </div>
              </div>

              {/* Release Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Release Date</label>
                <input
                  type="date"
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Remarks</label>
              <textarea
                placeholder="Remarks (e.g. Received by driver, etc.)"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm h-20"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setIsReleasing(false); setSelectedReceipt(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-sm transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition shadow-sm"
              >
                Release Stock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Stock Out Logs Table */}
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

          {!isReleasing && (
            <button 
              onClick={() => setIsReleasing(true)}
              className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
            >
              <RiInboxUnarchiveLine size={18} />
              New Stock Out Entry
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading stock out logs...</div>
        ) : filteredOutLogs.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No release entries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                  <th className="p-4">Receipt No.</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Bags Released</th>
                  <th className="p-4">Weight Released</th>
                  <th className="p-4">Release Date</th>
                  <th className="p-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredOutLogs.map((log) => {
                  // Safeguard receipt number rendering (handle receiptNumber vs receiptNo)
                  const displayReceipt = log.receiptNumber || log.receiptNo || "N/A";
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-4">
                        <span className="font-bold text-slate-800">{displayReceipt}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-700">{getCustomerName(log.customerId)}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-emerald-600">{log.bagsReleased}</span> Bags
                      </td>
                      <td className="p-4 text-slate-700 font-semibold">{log.totalWeight} Kg</td>
                      <td className="p-4 text-slate-600 font-semibold">{log.releaseDate}</td>
                      <td className="p-4 text-xs text-slate-400 italic max-w-xs truncate">{log.remarks || "No remarks"}</td>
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

export default StockOutView;
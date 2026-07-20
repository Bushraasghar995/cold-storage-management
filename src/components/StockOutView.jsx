import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc
} from "firebase/firestore";
import { RiInboxUnarchiveLine } from 'react-icons/ri';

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

  // Auto-populated or calculated states
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    if (!db) return;

    const unsubIn = onSnapshot(collection(db, "stockInLogs"), (snapshot) => {
      setStockInLogs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubCustomers = onSnapshot(collection(db, "customers"), (snapshot) => {
      setCustomers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubRacks = onSnapshot(collection(db, "racks"), (snapshot) => {
      setRacks(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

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

  const handleReceiptChange = (inLogId) => {
    setSelectedInLogId(inLogId);
    if (!inLogId) {
      setSelectedReceipt(null);
      setBagsReleased('');
      return;
    }

    const inLog = stockInLogs.find(log => log.id === inLogId);
    if (inLog) {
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
    const receiptNum = selectedReceipt.receiptNumber || selectedReceipt.receiptNo || "N/A";

    try {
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

  const getCustomerName = (id) => {
    const cust = customers.find(c => c.id === id);
    return cust ? cust.name : 'Unknown';
  };

  const filteredOutLogs = stockOutLogs.filter(log => {
    const receipt = (log.receiptNumber || log.receiptNo || '').toLowerCase();
    const custName = getCustomerName(log.customerId).toLowerCase();
    const query = searchTerm.toLowerCase();
    return receipt.includes(query) || custName.includes(query);
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Fixed Overlay Modal for Stock Out Form */}
      {isReleasing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">New Potato Stock Out (Release)</h3>
              <button onClick={() => { setIsReleasing(false); setSelectedReceipt(null); }} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRelease} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Receipt Number</label>
                  <select value={selectedInLogId} onChange={(e) => handleReceiptChange(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white" required>
                    <option value="">Select Receipt...</option>
                    {stockInLogs.map(log => (
                      <option key={log.id} value={log.id}>{log.receiptNumber || log.receiptNo} - {getCustomerName(log.customerId)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Customer (Auto)</label>
                  <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600">{selectedReceipt ? getCustomerName(selectedReceipt.customerId) : "---"}</div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Total Stored Bags (Auto)</label>
                  <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600">{selectedReceipt ? `${selectedReceipt.remainingBags} Bags` : "---"}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Bags Released</label>
                  <input type="number" placeholder="e.g. 50" value={bagsReleased} onChange={(e) => setBagsReleased(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required disabled={!selectedReceipt} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Remaining Bags (Auto)</label>
                  <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600">
                    {selectedReceipt && bagsReleased !== '' ? `${Math.max(0, selectedReceipt.remainingBags - Number(bagsReleased))} Bags` : selectedReceipt ? `${selectedReceipt.remainingBags} Bags` : "---"}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Total Weight Released (Auto)</label>
                  <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-emerald-600">
                    {selectedReceipt && bagsReleased !== '' ? `${Number(bagsReleased) * Number(selectedReceipt.weightPerBag)} Kg` : "0 Kg"}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Release Date</label>
                  <input type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Remarks</label>
                <textarea placeholder="Remarks..." value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm h-20" />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => { setIsReleasing(false); setSelectedReceipt(null); }} className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-sm">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm shadow-sm">Release Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Table View */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-slate-800">Stock Out Records</h2>
          <div className="relative w-full md:w-72">
            <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-4 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
          </div>
          <button onClick={() => setIsReleasing(true)} className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
            <RiInboxUnarchiveLine size={18} /> New Stock Out Entry
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                  <th className="p-4">Receipt No.</th><th className="p-4">Customer</th><th className="p-4">Bags Released</th><th className="p-4">Weight</th><th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredOutLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-slate-800">{log.receiptNumber || log.receiptNo}</td>
                    <td className="p-4 font-semibold text-slate-700">{getCustomerName(log.customerId)}</td>
                    <td className="p-4 font-bold text-emerald-600">{log.bagsReleased} Bags</td>
                    <td className="p-4 font-semibold text-slate-700">{log.totalWeight} Kg</td>
                    <td className="p-4 font-semibold text-slate-600">{log.releaseDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockOutView;